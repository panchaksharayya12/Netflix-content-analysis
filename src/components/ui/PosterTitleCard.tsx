"use client";

import React, { useState } from "react";
import { ArrowUpRight, Film, Tv } from "lucide-react";
import { useTitleArtwork } from "@/hooks/useTitleArtwork";
import type { TitleRecord } from "@/lib/types";

interface PosterTitleCardProps {
  title: TitleRecord;
  onSelect: (title: TitleRecord) => void;
  compact?: boolean;
  featured?: boolean;
}

/**
 * Minimalist Criterion-inspired archival monograph cover displayed cleanly
 * when a regional or archival title has no verified external movie poster.
 * Avoids repeating identical generic photos across adjacent cards.
 */
function ArchivalMonographPlate({
  title,
  accentHex,
}: {
  title: TitleRecord;
  accentHex: string;
}) {
  const seed = Number.parseInt(title.showId.replace(/\D/g, ""), 10) || 19;
  const cx = 60 + (seed % 80);
  const cy = 90 + ((seed * 17) % 100);
  const r = 34 + (seed % 26);

  return (
    <div className="relative flex h-full w-full flex-col justify-between bg-[#13101D] p-4">
      <svg
        aria-hidden="true"
        viewBox="0 0 200 260"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
      >
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={accentHex}
          strokeWidth="0.9"
          strokeDasharray="3 4"
        />
        <circle
          cx={cx}
          cy={cy}
          r={Math.max(12, r * 0.45)}
          fill="none"
          stroke="#B8A7E8"
          strokeWidth="0.8"
        />
        <line
          x1="16"
          y1="210"
          x2="184"
          y2="210"
          stroke="rgba(243,239,232,0.12)"
          strokeWidth="0.75"
        />
      </svg>

      <div className="h-8" />

      <div className="relative z-10 my-auto">
        <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#898596]">
          ARCHIVE MONOGRAPH
        </div>
        <div className="mt-1.5 font-display text-lg font-medium italic leading-snug text-[#F3EFE8]/90">
          {title.primaryGenre}
        </div>
        <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#898596]">
          {title.primaryCountry}
        </div>
        {title.directors.length > 0 ? (
          <div className="mt-2.5 truncate font-mono text-[10px] text-[#B8A7E8]">
            Dir. {title.directors[0]}
          </div>
        ) : null}
      </div>

      <div className="h-6" />
    </div>
  );
}

export function PosterTitleCard({
  title,
  onSelect,
  compact = false,
  featured = false,
}: PosterTitleCardProps) {
  const isMovie = title.type === "Movie";
  const accentHex = isMovie ? "#D7F36A" : "#B8A7E8";
  const { src, alt, isRealPoster } = useTitleArtwork(title);
  const [imgFailed, setImgFailed] = useState(false);

  const showPhoto = isRealPoster && !imgFailed;

  if (featured) {
    return (
      <button
        type="button"
        onClick={() => onSelect(title)}
        className="group relative flex w-full flex-col overflow-hidden rounded-[14px] border border-[#F3EFE8]/15 bg-[#1E1A2B] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D7F36A]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7F36A] sm:flex-row sm:items-start"
      >
        <div className="relative aspect-[2/3] w-full shrink-0 self-center overflow-hidden bg-[#120F1B] sm:w-[225px] sm:self-start">
          {showPhoto ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(18,15,27,0.5) 0%, transparent 25%, transparent 75%, rgba(18,15,27,0.85) 100%)",
                }}
              />
            </>
          ) : (
            <ArchivalMonographPlate title={title} accentHex={accentHex} />
          )}

          <div className="absolute left-3 top-3">
            <span className="rounded border border-[#F3EFE8]/25 bg-[#171421]/90 px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#F3EFE8]">
              {title.rating}
            </span>
          </div>
          <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#F3EFE8]/90">
            <span>#{title.showId.toUpperCase()}</span>
            <span className="text-[#D7F36A]">{title.releaseYear}</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F3EFE8]/15 bg-[#171421] px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em]"
                style={{ color: accentHex }}
              >
                {isMovie ? <Film className="h-3 w-3" /> : <Tv className="h-3 w-3" />}
                Featured · {title.type}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D7F36A]">
                ADDED {title.dateAdded ?? "UNDATED"}
              </span>
            </div>

            <div className="mt-4 flex items-start justify-between gap-3">
              <h3 className="font-display text-2xl font-semibold leading-tight text-[#F3EFE8] transition-colors group-hover:text-[#D7F36A] sm:text-3xl">
                {title.title}
              </h3>
              <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-[#898596] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D7F36A]" />
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#F3EFE8]/85">
              {title.description}
            </p>

            {title.directors.length > 0 ? (
              <p className="mt-3 font-mono text-[11px] text-[#898596]">
                Directed by{" "}
                <span className="text-[#F3EFE8]">{title.directors.join(", ")}</span>
              </p>
            ) : null}
          </div>

          <div className="mt-5 space-y-3 border-t border-[#F3EFE8]/10 pt-4">
            <div className="flex flex-wrap gap-1.5">
              {title.genres.map((g) => (
                <span
                  key={g}
                  className="rounded-md bg-[#262136] px-2.5 py-1 text-[11px] text-[#F3EFE8]/90"
                >
                  {g}
                </span>
              ))}
            </div>
            <div className="flex items-center justify-between text-xs text-[#898596]">
              <span>{title.primaryCountry}</span>
              <span className="font-mono font-medium tabular-nums text-[#B8A7E8]">
                {title.durationRaw}
              </span>
            </div>
          </div>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(title)}
      className="group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[14px] border border-[#F3EFE8]/10 bg-[#1E1A2B] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F3EFE8]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7F36A]"
    >
      <div className="w-full">
        <div
          className={`relative w-full overflow-hidden bg-[#120F1B] ${
            compact ? "aspect-[4/4.3]" : "aspect-[3/4]"
          }`}
        >
          {showPhoto ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(18,15,27,0.58) 0%, rgba(18,15,27,0.06) 34%, rgba(18,15,27,0.14) 68%, rgba(30,26,43,0.98) 100%)",
                }}
              />
            </>
          ) : (
            <ArchivalMonographPlate title={title} accentHex={accentHex} />
          )}

          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-3">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F3EFE8]/20 bg-[#171421]/90 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em]"
              style={{ color: accentHex }}
            >
              {isMovie ? <Film className="h-3 w-3" /> : <Tv className="h-3 w-3" />}
              {title.type}
            </span>

            <span className="rounded border border-[#F3EFE8]/25 bg-[#171421]/90 px-2 py-0.5 font-mono text-[10px] tabular-nums text-[#F3EFE8]">
              {title.rating}
            </span>
          </div>

          <div className="absolute bottom-2.5 left-3 right-3 z-10 flex items-baseline justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F3EFE8]/85">
              #{title.showId.toUpperCase()}
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums text-[#F3EFE8]">
              {title.releaseYear}
            </span>
          </div>
        </div>

        <div className="px-4 pt-3">
          <h3
            className={`font-display font-semibold leading-snug text-[#F3EFE8] transition-colors group-hover:text-[#D7F36A] ${
              compact ? "line-clamp-2 text-base" : "line-clamp-2 text-lg"
            }`}
          >
            {title.title}
          </h3>

          {!compact ? (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#898596]">
              {title.description}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-3 space-y-2 border-t border-[#F3EFE8]/10 px-4 pb-4 pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {title.genres.slice(0, 2).map((genre) => (
            <span
              key={genre}
              className="rounded-md bg-[#262136] px-2 py-0.5 text-[11px] text-[#F3EFE8]/85"
            >
              {genre}
            </span>
          ))}
          {title.genres.length > 2 ? (
            <span className="font-mono text-[10px] text-[#898596]">
              +{title.genres.length - 2}
            </span>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] text-[#898596]">
          <span className="truncate">{title.primaryCountry}</span>
          <span className="shrink-0 font-mono tabular-nums text-[#F3EFE8]/80">
            {title.durationRaw}
          </span>
        </div>
      </div>
    </button>
  );
}
