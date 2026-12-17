#!/usr/bin/env python3
"""
Fetches verified title-specific posters for showcased and recent Netflix titles
using free, unauthenticated public APIs (TVMaze, iTunes Search, Wikipedia).
- Downloads local copies for the top showcased titles into `public/posters/`
- Indexes verified external HTTPS poster URLs for 250+ recent & notable titles
  into `public/data/title_artwork.json`.
"""

from __future__ import annotations

import json
import re
import unicodedata
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
CATALOG_JSON = ROOT / "public" / "data" / "netflix_catalog.json"
POSTERS_DIR = ROOT / "public" / "posters"
ARTWORK_INDEX = ROOT / "public" / "data" / "title_artwork.json"

HEADERS = {"User-Agent": "ScreenVaultArchive/1.0 (https://github.com/screenvault)"}


def norm(text: str) -> str:
    cleaned = unicodedata.normalize("NFKC", text).casefold().strip()
    cleaned = re.sub(r"[^a-z0-9]+", " ", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def strict_title_match(candidate: str, target_title: str) -> bool:
    c = norm(candidate)
    t = norm(target_title)
    if not c or not t:
        return False
    return (
        c == t
        or c.startswith(f"{t} (")
        or candidate.casefold().startswith(f"{target_title.casefold()}:")
    )


def http_get_json(url: str, timeout: int = 8) -> Any:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def download_image(url: str, dest: Path) -> bool:
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=10) as resp:
            ctype = resp.headers.get("Content-Type", "")
            data = resp.read()
            if "image" not in ctype or len(data) < 2500:
                return False
            dest.write_bytes(data)
            return True
    except Exception:
        return False


def lookup_tvmaze(title: str, release_year: int) -> str | None:
    q = urllib.parse.quote_plus(title)
    try:
        results = http_get_json(f"https://api.tvmaze.com/search/shows?q={q}")
    except Exception:
        return None
    if not isinstance(results, list):
        return None

    for item in results[:6]:
        show = item.get("show") or {}
        name = show.get("name") or ""
        image = (show.get("image") or {}).get("medium") or (show.get("image") or {}).get("original")
        if not image:
            continue
        premiered = show.get("premiered") or ""
        yr_ok = True
        if premiered and len(premiered) >= 4 and premiered[:4].isdigit():
            yr_ok = abs(int(premiered[:4]) - release_year) <= 3
        if strict_title_match(name, title) and yr_ok:
            return image
    for item in results[:4]:
        show = item.get("show") or {}
        name = show.get("name") or ""
        image = (show.get("image") or {}).get("medium")
        if image and strict_title_match(name, title):
            return image
    return None


def lookup_itunes(title: str, content_type: str, release_year: int) -> str | None:
    q = urllib.parse.quote_plus(title)
    entity = "movie" if content_type == "Movie" else "tvSeason"
    try:
        payload = http_get_json(
            f"https://itunes.apple.com/search?term={q}&entity={entity}&limit=5"
        )
    except Exception:
        return None
    results = payload.get("results") or []

    for item in results:
        cand_name = item.get("trackName") or item.get("collectionName") or ""
        art = item.get("artworkUrl100")
        if not art:
            continue
        rel = item.get("releaseDate") or ""
        yr_ok = True
        if rel and len(rel) >= 4 and rel[:4].isdigit():
            yr_ok = abs(int(rel[:4]) - release_year) <= 3
        if strict_title_match(cand_name, title) and yr_ok:
            return art.replace("100x100bb", "400x600bb")
    return None


def lookup_wikipedia_thumb(title: str, content_type: str, release_year: int) -> str | None:
    candidates = [
        f"{title} ({release_year} film)" if content_type == "Movie" else f"{title} ({release_year} TV series)",
        f"{title} (film)" if content_type == "Movie" else f"{title} (TV series)",
        title,
    ]
    titles_param = urllib.parse.quote("|".join(c.replace(" ", "_") for c in candidates))
    url = (
        "https://en.wikipedia.org/w/api.php?action=query"
        f"&titles={titles_param}&prop=pageimages&pilicense=any&pithumbsize=500&redirects=1&format=json"
    )
    try:
        data = http_get_json(url)
        pages = list(((data.get("query") or {}).get("pages") or {}).values())
        for page in pages:
            thumb = (page.get("thumbnail") or {}).get("source")
            ptitle = page.get("title") or ""
            if thumb and not thumb.lower().endswith(".svg") and strict_title_match(ptitle, title):
                return thumb
    except Exception:
        pass

    try:
        sq = urllib.parse.quote_plus(f"{title} {release_year} {'film' if content_type == 'Movie' else 'TV series'}")
        sdata = http_get_json(
            f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={sq}&srlimit=3&format=json"
        )
        matched = [
            item["title"]
            for item in (sdata.get("query") or {}).get("search") or []
            if item.get("title") and strict_title_match(item["title"], title)
        ]
        if matched:
            q2 = urllib.parse.quote("|".join(t.replace(" ", "_") for t in matched))
            pdata = http_get_json(
                "https://en.wikipedia.org/w/api.php?action=query"
                f"&titles={q2}&prop=pageimages&pilicense=any&pithumbsize=500&redirects=1&format=json"
            )
            for page in ((pdata.get("query") or {}).get("pages") or {}).values():
                thumb = (page.get("thumbnail") or {}).get("source")
                if thumb and not thumb.lower().endswith(".svg"):
                    return thumb
    except Exception:
        pass
    return None


def resolve_record(rec: dict[str, Any], download_local: bool) -> tuple[str, str] | None:
    show_id = rec["showId"]
    title = rec["title"]
    ctype = rec["type"]
    year = int(rec["releaseYear"])

    dest = POSTERS_DIR / f"{show_id}.jpg"
    if dest.exists() and dest.stat().st_size > 2500:
        return (show_id, f"/posters/{show_id}.jpg")

    url: str | None = None
    if ctype == "TV Show":
        url = lookup_tvmaze(title, year) or lookup_itunes(title, ctype, year) or lookup_wikipedia_thumb(title, ctype, year)
    else:
        url = lookup_itunes(title, ctype, year) or lookup_wikipedia_thumb(title, ctype, year)

    if not url:
        return None

    if download_local and download_image(url, dest):
        return (show_id, f"/posters/{show_id}.jpg")
    return (show_id, url)


def main() -> None:
    POSTERS_DIR.mkdir(parents=True, exist_ok=True)
    catalog = json.loads(CATALOG_JSON.read_text(encoding="utf-8"))
    titles: list[dict[str, Any]] = catalog["titles"]

    local_ids: set[str] = set()
    selected: dict[str, dict[str, Any]] = {}

    for rec in titles[:60]:
        selected[rec["showId"]] = rec
        local_ids.add(rec["showId"])

    # Pre-index URLs for recent 260 titles + well-known classics
    for rec in titles[60:260]:
        selected[rec["showId"]] = rec

    movies = [t for t in titles if t["type"] == "Movie" and t["durationMinutes"] is not None]
    if movies:
        shortest = min(movies, key=lambda t: t["durationMinutes"])
        longest = max(movies, key=lambda t: t["durationMinutes"])
        selected[shortest["showId"]] = shortest
        selected[longest["showId"]] = longest
        local_ids.update([shortest["showId"], longest["showId"]])

    shows = [t for t in titles if t["type"] == "TV Show" and t["seasons"] is not None]
    if shows:
        longest_show = max(shows, key=lambda t: t["seasons"])
        selected[longest_show["showId"]] = longest_show
        local_ids.add(longest_show["showId"])

    showcase_names = {
        "squid game",
        "stranger things",
        "dark",
        "money heist",
        "breaking bad",
        "peaky blinders",
        "the witcher",
        "roma",
        "the irishman",
        "marriage story",
        "bojack horseman",
        "narcos",
        "snowpiercer",
        "inception",
        "and then came lola",
        "sherlock",
        "black mirror",
        "the crown",
        "ozark",
        "mindhunter",
        "the queen's gambit",
    }
    for t in titles:
        if t["title"].casefold() in showcase_names:
            selected[t["showId"]] = t
            local_ids.add(t["showId"])

    existing: dict[str, str] = {}
    if ARTWORK_INDEX.exists():
        try:
            existing = json.loads(ARTWORK_INDEX.read_text(encoding="utf-8"))
        except Exception:
            existing = {}

    targets = [r for r in selected.values() if r["showId"] not in existing]
    artwork_map = dict(existing)

    with ThreadPoolExecutor(max_workers=10) as pool:
        futures = {
            pool.submit(resolve_record, rec, rec["showId"] in local_ids): rec["showId"]
            for rec in targets
        }
        for fut in as_completed(futures):
            res = fut.result()
            if res:
                sid, resolved_path = res
                artwork_map[sid] = resolved_path

    ARTWORK_INDEX.write_text(
        json.dumps(dict(sorted(artwork_map.items())), indent=2),
        encoding="utf-8",
    )
    print(f"Artwork index size: {len(artwork_map)} titles ({len(list(POSTERS_DIR.glob('*.jpg')))} local posters)")


if __name__ == "__main__":
    main()
