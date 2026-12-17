"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Calendar, Clock, Film, Globe2, Tag, Tv, Users, X } from "lucide-react";
import { useTitleArtwork } from "@/hooks/useTitleArtwork";
import { selectPosterArt } from "@/lib/posterArt";
import type { TitleRecord } from "@/lib/types";

interface TitleDossierModalProps {
  title: TitleRecord | null;
  onClose: () => void;
}

function ModalHeaderArtwork({ title }: { title: TitleRecord }) {
  const { src, alt, fallbackSrc } = useTitleArtwork(title);
  const category = selectPosterArt(title).categoryLabel;
  return (
    <div className="mb-5 flex items-center gap-4 rounded-xl border border-[#F3EFE8]/10 bg-[#120F1B] p-3">
      <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-lg border border-[#F3EFE8]/15 bg-[#171421]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (e.currentTarget.src !== fallbackSrc) {
              e.currentTarget.src = fallbackSrc;
            }
          }}
          className="h-full w-full object-cover object-top"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7F36A]">
          SCREENVAULT ARCHIVE MONOGRAPH
        </div>
        <div className="mt-1 font-display text-lg font-semibold text-[#F3EFE8] truncate">
          {title.title}
        </div>
        <div className="mt-1 font-mono text-[11px] text-[#898596]">
          {category} · {title.releaseYear} · {title.durationRaw}
        </div>
      </div>
    </div>
  );
}

export function TitleDossierModal({ title, onClose }: TitleDossierModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!title) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [title, onClose]);

  return (
    <AnimatePresence>
      {title ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="title-dossier-heading"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            className="fixed inset-0 bg-[#0B0912]/80"
            onClick={onClose}
          />

          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#F3EFE8]/15 bg-[#1E1A2B] p-6 shadow-card sm:p-8"
          >
            <ModalHeaderArtwork title={title} />

            <div className="flex items-start justify-between gap-4 border-b border-[#F3EFE8]/10 pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.14em] ${
                      title.type === "Movie"
                        ? "bg-[#D7F36A]/15 text-[#D7F36A]"
                        : "bg-[#B8A7E8]/15 text-[#B8A7E8]"
                    }`}
                  >
                    {title.type === "Movie" ? (
                      <Film className="h-3 w-3" />
                    ) : (
                      <Tv className="h-3 w-3" />
                    )}
                    {title.type}
                  </span>
                  <span className="rounded border border-[#F3EFE8]/15 bg-[#171421] px-2 py-0.5 font-mono text-[11px] text-[#F3EFE8]">
                    {title.rating}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#898596]">
                    ARCHIVE ID · {title.showId.toUpperCase()}
                  </span>
                </div>

                <h2
                  id="title-dossier-heading"
                  className="mt-3 font-display text-2xl font-semibold leading-tight text-[#F3EFE8] sm:text-3xl"
                >
                  {title.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close title dossier"
                className="rounded-lg border border-[#F3EFE8]/10 bg-[#171421] p-2 text-[#898596] transition-colors hover:border-[#F3EFE8]/25 hover:text-[#F3EFE8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7F36A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-3">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                  <Calendar className="h-3 w-3 text-[#D7F36A]" />
                  Release Year
                </div>
                <div className="mt-1 font-mono text-base font-medium tabular-nums text-[#F3EFE8]">
                  {title.releaseYear}
                </div>
              </div>

              <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-3">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                  <Clock className="h-3 w-3 text-[#B8A7E8]" />
                  Runtime
                </div>
                <div className="mt-1 font-mono text-base font-medium tabular-nums text-[#F3EFE8]">
                  {title.durationRaw}
                </div>
              </div>

              <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-3">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                  <Calendar className="h-3 w-3 text-[#FF786B]" />
                  Added to Netflix
                </div>
                <div className="mt-1 font-mono text-sm font-medium tabular-nums text-[#F3EFE8]">
                  {title.dateAdded ?? "Undated"}
                </div>
              </div>

              <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-3">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                  <Globe2 className="h-3 w-3 text-[#D7F36A]" />
                  Origin Count
                </div>
                <div className="mt-1 font-mono text-sm font-medium tabular-nums text-[#F3EFE8]">
                  {title.countries.length > 0
                    ? `${title.countries.length} ${title.countries.length === 1 ? "country" : "countries"}`
                    : "Unspecified"}
                </div>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#898596]">
                Editorial Synopsis
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#F3EFE8]/90">
                {title.description}
              </p>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421]/70 p-4">
                <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#898596]">
                  <Tag className="h-3.5 w-3.5 text-[#D7F36A]" />
                  Catalogue Genres
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {title.genres.map((g) => (
                    <span
                      key={g}
                      className="rounded-md bg-[#262136] px-2.5 py-1 text-xs text-[#F3EFE8]"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421]/70 p-4">
                <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#898596]">
                  <Globe2 className="h-3.5 w-3.5 text-[#B8A7E8]" />
                  Production Countries
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {title.countries.length > 0 ? (
                    title.countries.map((c) => (
                      <span
                        key={c}
                        className="rounded-md bg-[#262136] px-2.5 py-1 text-xs text-[#F3EFE8]"
                      >
                        {c}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs italic text-[#898596]">
                      Country metadata omitted in source record
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3 rounded-xl border border-[#F3EFE8]/10 bg-[#171421]/70 p-4">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#898596]">
                  Director(s)
                </div>
                <p className="mt-1 text-sm text-[#F3EFE8]">
                  {title.directors.length > 0
                    ? title.directors.join(", ")
                    : "Not attributed in catalogue metadata"}
                </p>
              </div>

              <div className="border-t border-[#F3EFE8]/10 pt-3">
                <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#898596]">
                  <Users className="h-3.5 w-3.5 text-[#FF786B]" />
                  Featured Cast
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#F3EFE8]/85">
                  {title.cast.length > 0
                    ? title.cast.join(", ")
                    : "Cast list omitted in source record"}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
