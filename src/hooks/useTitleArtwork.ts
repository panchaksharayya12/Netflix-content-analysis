"use client";

import { useEffect, useState } from "react";
import { useOptionalCatalog } from "@/context/CatalogContext";
import { selectPosterArt } from "@/lib/posterArt";
import type { TitleRecord } from "@/lib/types";

const CLIENT_ART_CACHE = new Map<string, string | null>();
const IN_FLIGHT = new Map<string, Promise<string | null>>();

function fetchArtworkUrl(title: TitleRecord): Promise<string | null> {
  const key = title.showId;
  if (CLIENT_ART_CACHE.has(key)) {
    return Promise.resolve(CLIENT_ART_CACHE.get(key) ?? null);
  }
  const existing = IN_FLIGHT.get(key);
  if (existing) return existing;

  const promise = fetch(
    `/api/artwork?title=${encodeURIComponent(title.title)}&type=${encodeURIComponent(
      title.type
    )}&year=${title.releaseYear}`
  )
    .then((res) => (res.ok ? (res.json() as Promise<{ url: string | null }>) : { url: null }))
    .then((data) => {
      const url = data.url ?? null;
      CLIENT_ART_CACHE.set(key, url);
      IN_FLIGHT.delete(key);
      return url;
    })
    .catch(() => {
      CLIENT_ART_CACHE.set(key, null);
      IN_FLIGHT.delete(key);
      return null;
    });

  IN_FLIGHT.set(key, promise);
  return promise;
}

export function useTitleArtwork(title: TitleRecord): {
  src: string;
  alt: string;
  isRealPoster: boolean;
  fallbackSrc: string;
} {
  const catalog = useOptionalCatalog();
  const localMatch = catalog?.artworkMap[title.showId];
  const fallback = selectPosterArt(title);
  const preCached = localMatch ?? CLIENT_ART_CACHE.get(title.showId);

  const [resolvedUrl, setResolvedUrl] = useState<string | null>(
    preCached ?? null
  );

  useEffect(() => {
    setResolvedUrl(localMatch ?? CLIENT_ART_CACHE.get(title.showId) ?? null);
    if (localMatch || CLIENT_ART_CACHE.has(title.showId)) {
      return;
    }

    if (!catalog) return;

    let active = true;
    fetchArtworkUrl(title).then((url) => {
      if (active && url) {
        setResolvedUrl(url);
      }
    });

    return () => {
      active = false;
    };
  }, [localMatch, catalog, title]);

  if (resolvedUrl) {
    return {
      src: resolvedUrl,
      alt: `${title.title} (${title.releaseYear}) official poster`,
      isRealPoster: true,
      fallbackSrc: fallback.src,
    };
  }

  return {
    src: fallback.src,
    alt: fallback.alt,
    isRealPoster: false,
    fallbackSrc: fallback.src,
  };
}
