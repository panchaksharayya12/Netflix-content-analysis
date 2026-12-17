import { NextRequest, NextResponse } from "next/server";

const MEMORY_CACHE = new Map<string, string | null>();
const USER_AGENT = "ScreenVaultArchive/1.0";

function normalize(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isStrictTitleMatch(candidate: string, targetTitle: string): boolean {
  const c = normalize(candidate);
  const t = normalize(targetTitle);
  if (!c || !t) return false;
  return c === t || c.startsWith(`${t} (`) || candidate.toLowerCase().startsWith(`${targetTitle.toLowerCase()}:`);
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function lookupTvMaze(title: string, year: number): Promise<string | null> {
  const data = await fetchJson<
    Array<{
      show?: {
        name?: string;
        premiered?: string;
        image?: { medium?: string; original?: string };
      };
    }>
  >(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(title)}`);
  if (!Array.isArray(data)) return null;

  for (const item of data.slice(0, 6)) {
    const show = item.show;
    if (!show?.image?.medium || !show.name) continue;
    const premieredYr = show.premiered ? Number.parseInt(show.premiered.slice(0, 4), 10) : NaN;
    const yrOk = Number.isNaN(premieredYr) || Math.abs(premieredYr - year) <= 3;
    if (isStrictTitleMatch(show.name, title) && yrOk) return show.image.medium;
  }
  for (const item of data.slice(0, 4)) {
    if (item.show?.image?.medium && item.show.name && isStrictTitleMatch(item.show.name, title)) {
      return item.show.image.medium;
    }
  }
  return null;
}

async function lookupItunes(
  title: string,
  type: string,
  year: number
): Promise<string | null> {
  const entity = type === "Movie" ? "movie" : "tvSeason";
  const data = await fetchJson<{
    results?: Array<{
      trackName?: string;
      collectionName?: string;
      releaseDate?: string;
      artworkUrl100?: string;
    }>;
  }>(
    `https://itunes.apple.com/search?term=${encodeURIComponent(title)}&entity=${entity}&limit=5`
  );
  const results = data?.results;
  if (!Array.isArray(results)) return null;

  for (const item of results) {
    if (!item.artworkUrl100) continue;
    const rawName = item.trackName ?? item.collectionName ?? "";
    const relYr = item.releaseDate ? Number.parseInt(item.releaseDate.slice(0, 4), 10) : NaN;
    const yrOk = Number.isNaN(relYr) || Math.abs(relYr - year) <= 3;
    if (isStrictTitleMatch(rawName, title) && yrOk) {
      return item.artworkUrl100.replace("100x100bb", "400x600bb");
    }
  }
  return null;
}

async function lookupWikipedia(
  title: string,
  type: string,
  year: number
): Promise<string | null> {
  const candidates = [
    type === "Movie" ? `${title} (${year} film)` : `${title} (${year} TV series)`,
    type === "Movie" ? `${title} (film)` : `${title} (TV series)`,
    title,
  ];

  // Query all 3 candidates in one batched MediaWiki request
  const titlesParam = candidates.map((c) => c.replace(/ /g, "_")).join("|");
  const data = await fetchJson<{
    query?: {
      pages?: Record<
        string,
        { title?: string; thumbnail?: { source?: string } }
      >;
    };
  }>(
    `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      titlesParam
    )}&prop=pageimages&pilicense=any&pithumbsize=500&redirects=1&format=json`
  );

  const pages = Object.values(data?.query?.pages ?? {});
  for (const cand of candidates) {
    const matched = pages.find(
      (p) =>
        p.title &&
        isStrictTitleMatch(p.title, cand) &&
        p.thumbnail?.source &&
        !p.thumbnail.source.toLowerCase().endsWith(".svg")
    );
    if (matched?.thumbnail?.source) {
      return matched.thumbnail.source;
    }
  }

  for (const page of pages) {
    const src = page.thumbnail?.source;
    if (
      src &&
      !src.toLowerCase().endsWith(".svg") &&
      page.title &&
      isStrictTitleMatch(page.title, title)
    ) {
      return src;
    }
  }

  // Verified search fallback
  const searchQuery = `${title} ${year} ${type === "Movie" ? "film" : "TV series"}`;
  const sdata = await fetchJson<{
    query?: { search?: Array<{ title?: string }> };
  }>(
    `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      searchQuery
    )}&srlimit=3&format=json`
  );

  const matchingTitles = (sdata?.query?.search ?? [])
    .map((item) => item.title)
    .filter((t): t is string => Boolean(t && isStrictTitleMatch(t, title)));

  if (matchingTitles.length > 0) {
    const pdata = await fetchJson<{
      query?: { pages?: Record<string, { thumbnail?: { source?: string } }> };
    }>(
      `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
        matchingTitles.map((t) => t.replace(/ /g, "_")).join("|")
      )}&prop=pageimages&pilicense=any&pithumbsize=500&redirects=1&format=json`
    );
    for (const page of Object.values(pdata?.query?.pages ?? {})) {
      const src = page.thumbnail?.source;
      if (src && !src.toLowerCase().endsWith(".svg")) return src;
    }
  }

  return null;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get("title") ?? "").trim();
  const type = (searchParams.get("type") ?? "Movie").trim();
  const year = Number.parseInt(searchParams.get("year") ?? "2020", 10) || 2020;

  if (!title) {
    return NextResponse.json({ url: null }, { status: 400 });
  }

  const cacheKey = `${type}:${year}:${title.toLowerCase()}`;
  if (MEMORY_CACHE.has(cacheKey)) {
    return NextResponse.json({ url: MEMORY_CACHE.get(cacheKey) ?? null });
  }

  let resolved: string | null = null;
  if (type === "TV Show") {
    resolved =
      (await lookupTvMaze(title, year)) ??
      (await lookupItunes(title, type, year)) ??
      (await lookupWikipedia(title, type, year));
  } else {
    resolved =
      (await lookupItunes(title, type, year)) ??
      (await lookupWikipedia(title, type, year));
  }

  if (MEMORY_CACHE.size > 2000) {
    MEMORY_CACHE.clear();
  }
  MEMORY_CACHE.set(cacheKey, resolved);

  return NextResponse.json(
    { url: resolved },
    {
      headers: {
        "Cache-Control": "public, max-age=86400",
      },
    }
  );
}
