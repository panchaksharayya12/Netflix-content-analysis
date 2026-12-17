#!/usr/bin/env python3
"""
SCREENVAULT Data Preparation & Validation Pipeline
---------------------------------------------------
Reads the raw Kaggle Netflix Movies and TV Shows CSV (`data/raw/netflix_titles.csv`),
performs schema validation, repairs known source column shifts, normalizes dates and
durations, cleans multi-value fields (country, listed_in, director, cast), deduplicates
on normalized (title, type, release_year), and outputs:
  1. data/processed/netflix_titles_clean.csv
  2. data/processed/data_quality_report.json
  3. public/data/netflix_catalog.json
"""

from __future__ import annotations

import csv
import json
import re
import unicodedata
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
RAW_CSV = ROOT / "data" / "raw" / "netflix_titles.csv"
PROCESSED_DIR = ROOT / "data" / "processed"
PUBLIC_DATA_DIR = ROOT / "public" / "data"

REQUIRED_COLUMNS = [
    "show_id",
    "type",
    "title",
    "director",
    "cast",
    "country",
    "date_added",
    "release_year",
    "rating",
    "duration",
    "listed_in",
    "description",
]

DURATION_IN_RATING_RE = re.compile(r"^(\d+)\s+min$", re.IGNORECASE)
MOVIE_DURATION_RE = re.compile(r"^(\d+)\s+min$", re.IGNORECASE)
TV_DURATION_RE = re.compile(r"^(\d+)\s+Seasons?$", re.IGNORECASE)


def normalize_text(value: str | None) -> str:
    if not value:
        return ""
    cleaned = unicodedata.normalize("NFKC", value).strip()
    return re.sub(r"\s+", " ", cleaned)


def title_dedupe_key(title: str, content_type: str, release_year: int) -> tuple[str, str, int]:
    norm_title = normalize_text(title).casefold()
    return (norm_title, content_type.strip().casefold(), release_year)


def split_multi_value(raw: str | None) -> list[str]:
    if not raw:
        return []
    seen: set[str] = set()
    items: list[str] = []
    for part in raw.split(","):
        token = normalize_text(part)
        if token and token not in seen:
            seen.add(token)
            items.append(token)
    return items


def parse_date_added(raw: str | None) -> tuple[str | None, int | None, int | None]:
    token = normalize_text(raw)
    if not token:
        return (None, None, None)
    for fmt in ("%B %d, %Y", "%b %d, %Y", "%Y-%m-%d"):
        try:
            dt = datetime.strptime(token, fmt)
            return (dt.strftime("%Y-%m-%d"), dt.year, dt.month)
        except ValueError:
            continue
    raise ValueError(f"Unrecognized date_added format: {raw!r}")


def parse_duration(content_type: str, raw_duration: str) -> tuple[int | None, int | None]:
    token = normalize_text(raw_duration)
    if not token:
        return (None, None)
    if content_type == "Movie":
        m = MOVIE_DURATION_RE.match(token)
        if not m:
            raise ValueError(f"Unexpected Movie duration: {raw_duration!r}")
        return (int(m.group(1)), None)
    if content_type == "TV Show":
        m = TV_DURATION_RE.match(token)
        if not m:
            raise ValueError(f"Unexpected TV Show duration: {raw_duration!r}")
        return (None, int(m.group(1)))
    raise ValueError(f"Unexpected content_type: {content_type!r}")


def completeness_score(rec: dict[str, Any]) -> tuple[str, int, int]:
    """Ranking key to retain the best record when deduplicating."""
    date_sort = rec["dateAdded"] or "0000-00-00"
    non_empty_fields = sum(
        [
            bool(rec["directors"]),
            bool(rec["cast"]),
            bool(rec["countries"]),
            bool(rec["dateAdded"]),
            rec["rating"] != "Unknown",
            bool(rec["description"]),
        ]
    )
    # Prefer newer date_added, higher metadata completeness, and lower numeric show_id
    try:
        numeric_id = -int(rec["showId"].lstrip("s"))
    except ValueError:
        numeric_id = 0
    return (date_sort, non_empty_fields, numeric_id)


def main() -> None:
    if not RAW_CSV.exists():
        raise FileNotFoundError(f"Raw dataset missing at {RAW_CSV}")

    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_DATA_DIR.mkdir(parents=True, exist_ok=True)

    with RAW_CSV.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        if reader.fieldnames != REQUIRED_COLUMNS:
            raise ValueError(f"Schema mismatch. Expected {REQUIRED_COLUMNS}, got {reader.fieldnames}")
        raw_rows = list(reader)

    raw_missing = {
        col: sum(1 for row in raw_rows if not normalize_text(row.get(col)))
        for col in REQUIRED_COLUMNS
    }

    repaired_rows: list[dict[str, str]] = []
    parsed_records: list[dict[str, Any]] = []
    empty_country_tokens_removed = 0

    for row in raw_rows:
        show_id = normalize_text(row["show_id"])
        content_type = normalize_text(row["type"])
        title = normalize_text(row["title"])
        release_year = int(normalize_text(row["release_year"]))
        rating = normalize_text(row["rating"])
        duration_raw = normalize_text(row["duration"])

        # Known Kaggle CSV shift repair: 3 Louis C.K. entries have duration in `rating`
        if not duration_raw and DURATION_IN_RATING_RE.match(rating):
            repaired_rows.append(
                {
                    "show_id": show_id,
                    "title": title,
                    "original_rating": rating,
                    "original_duration": duration_raw,
                    "repaired_rating": "Unknown",
                    "repaired_duration": rating,
                }
            )
            duration_raw = rating
            rating = "Unknown"
        elif not rating:
            rating = "Unknown"

        date_added_iso, added_year, added_month = parse_date_added(row["date_added"])
        duration_minutes, seasons = parse_duration(content_type, duration_raw)

        raw_country_parts = (row["country"] or "").split(",")
        empty_country_tokens_removed += sum(
            1 for part in raw_country_parts if row["country"].strip() and not normalize_text(part)
        )
        countries = split_multi_value(row["country"])
        genres = split_multi_value(row["listed_in"])
        directors = split_multi_value(row["director"])
        cast = split_multi_value(row["cast"])
        description = normalize_text(row["description"])

        parsed_records.append(
            {
                "showId": show_id,
                "type": content_type,
                "title": title,
                "directors": directors,
                "cast": cast,
                "countries": countries,
                "primaryCountry": countries[0] if countries else "Unspecified",
                "dateAdded": date_added_iso,
                "addedYear": added_year,
                "addedMonth": added_month,
                "releaseYear": release_year,
                "rating": rating,
                "durationRaw": duration_raw,
                "durationMinutes": duration_minutes,
                "seasons": seasons,
                "genres": genres,
                "primaryGenre": genres[0] if genres else "Uncategorized",
                "description": description,
            }
        )

    # Deduplicate by normalized (title, type, release_year)
    grouped: dict[tuple[str, str, int], list[dict[str, Any]]] = defaultdict(list)
    for rec in parsed_records:
        key = title_dedupe_key(rec["title"], rec["type"], rec["releaseYear"])
        grouped[key].append(rec)

    deduped_records: list[dict[str, Any]] = []
    removed_duplicates: list[dict[str, Any]] = []

    for key, group in grouped.items():
        if len(group) == 1:
            deduped_records.append(group[0])
        else:
            sorted_group = sorted(group, key=completeness_score, reverse=True)
            kept = sorted_group[0]
            deduped_records.append(kept)
            for dropped in sorted_group[1:]:
                removed_duplicates.append(
                    {
                        "keptShowId": kept["showId"],
                        "keptTitle": kept["title"],
                        "keptDateAdded": kept["dateAdded"],
                        "droppedShowId": dropped["showId"],
                        "droppedTitle": dropped["title"],
                        "droppedDateAdded": dropped["dateAdded"],
                        "type": dropped["type"],
                        "releaseYear": dropped["releaseYear"],
                    }
                )

    # Sort deterministically by dateAdded descending (nulls last), then releaseYear desc, then title
    deduped_records.sort(
        key=lambda r: (
            r["dateAdded"] or "0000-00-00",
            r["releaseYear"],
            r["title"].casefold(),
        ),
        reverse=True,
    )

    # Validate post-clean invariants
    assert len({r["showId"] for r in deduped_records}) == len(deduped_records)
    assert all(r["type"] in {"Movie", "TV Show"} for r in deduped_records)
    assert all(
        (r["type"] == "Movie" and r["durationMinutes"] is not None and r["seasons"] is None)
        or (r["type"] == "TV Show" and r["seasons"] is not None and r["durationMinutes"] is None)
        for r in deduped_records
    )

    # Write clean CSV
    clean_csv_path = PROCESSED_DIR / "netflix_titles_clean.csv"
    csv_fields = [
        "show_id",
        "type",
        "title",
        "director",
        "cast",
        "country",
        "date_added",
        "added_year",
        "added_month",
        "release_year",
        "rating",
        "duration",
        "duration_minutes",
        "seasons",
        "listed_in",
        "description",
    ]
    with clean_csv_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=csv_fields)
        writer.writeheader()
        for r in deduped_records:
            writer.writerow(
                {
                    "show_id": r["showId"],
                    "type": r["type"],
                    "title": r["title"],
                    "director": ", ".join(r["directors"]),
                    "cast": ", ".join(r["cast"]),
                    "country": ", ".join(r["countries"]),
                    "date_added": r["dateAdded"] or "",
                    "added_year": r["addedYear"] or "",
                    "added_month": r["addedMonth"] or "",
                    "release_year": r["releaseYear"],
                    "rating": r["rating"],
                    "duration": r["durationRaw"],
                    "duration_minutes": r["durationMinutes"] if r["durationMinutes"] is not None else "",
                    "seasons": r["seasons"] if r["seasons"] is not None else "",
                    "listed_in": ", ".join(r["genres"]),
                    "description": r["description"],
                }
            )

    unique_countries = sorted({c for r in deduped_records for c in r["countries"]})
    unique_genres = sorted({g for r in deduped_records for g in r["genres"]})
    rating_counts = dict(Counter(r["rating"] for r in deduped_records).most_common())
    movie_count = sum(1 for r in deduped_records if r["type"] == "Movie")
    tv_count = sum(1 for r in deduped_records if r["type"] == "TV Show")
    movie_durations = [r["durationMinutes"] for r in deduped_records if r["durationMinutes"] is not None]
    dated_records = [r["dateAdded"] for r in deduped_records if r["dateAdded"]]

    quality_report = {
        "source": {
            "dataset": "Netflix Movies and TV Shows",
            "author": "Shivam Bansal (Kaggle)",
            "license": "CC0: Public Domain",
            "rawFile": "data/raw/netflix_titles.csv",
            "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        },
        "rowCounts": {
            "rawRows": len(raw_rows),
            "duplicatesRemoved": len(removed_duplicates),
            "cleanTitles": len(deduped_records),
            "movies": movie_count,
            "tvShows": tv_count,
        },
        "missingValuesRaw": raw_missing,
        "missingValuesClean": {
            "directors": sum(1 for r in deduped_records if not r["directors"]),
            "cast": sum(1 for r in deduped_records if not r["cast"]),
            "countries": sum(1 for r in deduped_records if not r["countries"]),
            "dateAdded": sum(1 for r in deduped_records if r["dateAdded"] is None),
            "ratingUnknown": sum(1 for r in deduped_records if r["rating"] == "Unknown"),
        },
        "cleaningActions": {
            "repairedColumnShifts": repaired_rows,
            "emptyCountryTokensRemoved": empty_country_tokens_removed,
            "removedDuplicates": removed_duplicates,
        },
        "summary": {
            "uniqueCountries": len(unique_countries),
            "uniqueGenres": len(unique_genres),
            "releaseYearRange": [
                min(r["releaseYear"] for r in deduped_records),
                max(r["releaseYear"] for r in deduped_records),
            ],
            "dateAddedRange": [min(dated_records), max(dated_records)],
            "avgMovieDurationMinutes": round(sum(movie_durations) / len(movie_durations), 2),
            "ratingDistribution": rating_counts,
            "countriesList": unique_countries,
            "genresList": unique_genres,
        },
    }

    report_path = PROCESSED_DIR / "data_quality_report.json"
    report_path.write_text(json.dumps(quality_report, indent=2, ensure_ascii=False), encoding="utf-8")

    # Public JSON payload consumed by Next.js app
    catalog_payload = {
        "meta": quality_report,
        "titles": deduped_records,
    }
    public_json_path = PUBLIC_DATA_DIR / "netflix_catalog.json"
    public_json_path.write_text(json.dumps(catalog_payload, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")

    print(f"Processed {len(raw_rows)} raw rows -> {len(deduped_records)} unique titles")
    print(f"Movies: {movie_count} | TV Shows: {tv_count}")
    print(f"Unique countries: {len(unique_countries)} | Unique genres: {len(unique_genres)}")
    print(f"Public JSON size: {public_json_path.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
