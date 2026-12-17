"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Filter,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";
import type { ContentType, FacetOption } from "@/lib/types";

interface MultiSelectPopoverProps {
  label: string;
  selected: string[];
  options: FacetOption[];
  onToggle: (value: string) => void;
  searchable?: boolean;
  accentColor?: "lime" | "lavender" | "coral";
}

function MultiSelectPopover({
  label,
  selected,
  options,
  onToggle,
  searchable = true,
  accentColor = "lime",
}: MultiSelectPopoverProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const filteredOptions = query.trim()
    ? options.filter((opt) =>
        opt.value.toLowerCase().includes(query.trim().toLowerCase())
      )
    : options;

  const badgeTone =
    accentColor === "lime"
      ? "bg-[#D7F36A] text-[#171421]"
      : accentColor === "lavender"
        ? "bg-[#B8A7E8] text-[#171421]"
        : "bg-[#FF786B] text-[#171421]";

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7F36A] ${
          selected.length > 0
            ? "border-[#F3EFE8]/30 bg-[#262136] text-[#F3EFE8]"
            : "border-[#F3EFE8]/10 bg-[#171421] text-[#F3EFE8]/85 hover:border-[#F3EFE8]/25"
        }`}
      >
        <span>{label}</span>
        {selected.length > 0 ? (
          <span
            className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-semibold tabular-nums ${badgeTone}`}
          >
            {selected.length}
          </span>
        ) : null}
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#898596] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open ? (
        <div className="absolute left-0 top-full z-40 mt-2 w-72 rounded-xl border border-[#F3EFE8]/15 bg-[#120F1B] p-2.5 shadow-card">
          <div className="mb-2 flex items-center justify-between border-b border-[#F3EFE8]/10 pb-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#898596]">
              Select {label}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded px-1.5 py-0.5 font-mono text-[10px] text-[#D7F36A] hover:bg-[#262136]"
            >
              Done
            </button>
          </div>
          {searchable ? (
            <div className="relative mb-2">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#898596]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Filter ${label.toLowerCase()}...`}
                className="w-full rounded-lg border border-[#F3EFE8]/10 bg-[#1E1A2B] py-1.5 pl-8 pr-3 text-xs text-[#F3EFE8] placeholder:text-[#898596] focus:border-[#D7F36A] focus:outline-none"
              />
            </div>
          ) : null}

          <div className="max-h-60 space-y-0.5 overflow-y-auto pr-1">
            {filteredOptions.length === 0 ? (
              <div className="py-4 text-center text-xs text-[#898596]">
                No matching options
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = selected.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onToggle(opt.value)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                      isSelected
                        ? "bg-[#262136] text-[#F3EFE8]"
                        : "text-[#F3EFE8]/80 hover:bg-[#1E1A2B]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          isSelected
                            ? "border-[#D7F36A] bg-[#D7F36A] text-[#171421]"
                            : "border-[#F3EFE8]/20 bg-transparent"
                        }`}
                      >
                        {isSelected ? <Check className="h-3 w-3 stroke-[3]" /> : null}
                      </span>
                      <span className="truncate">{opt.value}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#898596]">
                      {opt.count.toLocaleString()}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function GlobalFilterBar() {
  const {
    isLoading,
    allTitles,
    filteredTitles,
    filters,
    defaultFilters,
    filterOptions,
    activeFilterCount,
    setSearch,
    toggleType,
    toggleCountry,
    toggleGenre,
    toggleRating,
    setReleaseYearRange,
    resetFilters,
  } = useCatalog();

  const [minYear, maxYear] = filters.releaseYearRange;
  const defMin = defaultFilters.releaseYearRange[0];
  const defMax = defaultFilters.releaseYearRange[1];

  const eraPresets: Array<{ label: string; range: [number, number] }> = [
    { label: "All Eras", range: [defMin, defMax] },
    { label: "2016–2021", range: [Math.max(defMin, 2016), defMax] },
    { label: "2000–2015", range: [Math.max(defMin, 2000), Math.min(defMax, 2015)] },
    { label: "Classic ≤1999", range: [defMin, Math.min(defMax, 1999)] },
  ];

  const isEraActive = (r: [number, number]) =>
    minYear === r[0] && maxYear === r[1];

  return (
    <section
      aria-label="Global catalogue filters"
      className="sticky top-0 z-30 border-b border-[#F3EFE8]/10 bg-[#171421]/95 backdrop-blur-sm"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search */}
          <div className="relative w-full basis-full sm:w-auto sm:basis-auto sm:min-w-[210px] sm:flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#898596]" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search titles, directors, cast..."
              aria-label="Search titles, directors, cast, genres, or countries"
              className="w-full rounded-lg border border-[#F3EFE8]/10 bg-[#1E1A2B] py-2 pl-9 pr-8 text-xs text-[#F3EFE8] placeholder:text-[#898596] focus:border-[#D7F36A] focus:outline-none"
            />
            {filters.search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#898596] hover:text-[#F3EFE8]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          {/* Type multi-toggle */}
          <div
            className="inline-flex items-center rounded-lg border border-[#F3EFE8]/10 bg-[#120F1B] p-0.5"
            role="group"
            aria-label="Format filter"
          >
            {(["Movie", "TV Show"] as ContentType[]).map((t) => {
              const active = filters.types.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleType(t)}
                  aria-pressed={active}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? t === "Movie"
                        ? "bg-[#D7F36A] text-[#171421]"
                        : "bg-[#B8A7E8] text-[#171421]"
                      : "text-[#898596] hover:text-[#F3EFE8]"
                  }`}
                >
                  {t === "Movie" ? "Movies" : "TV Shows"}
                </button>
              );
            })}
          </div>

          {/* Multi-select facets */}
          <MultiSelectPopover
            label="Countries"
            selected={filters.countries}
            options={filterOptions.countries}
            onToggle={toggleCountry}
            accentColor="lime"
          />

          <MultiSelectPopover
            label="Genres"
            selected={filters.genres}
            options={filterOptions.genres}
            onToggle={toggleGenre}
            accentColor="lavender"
          />

          <MultiSelectPopover
            label="Ratings"
            selected={filters.ratings}
            options={filterOptions.ratings}
            onToggle={toggleRating}
            searchable={false}
            accentColor="coral"
          />

          {/* Release Year Inputs */}
          <div className="flex items-center gap-1.5 rounded-lg border border-[#F3EFE8]/10 bg-[#120F1B] px-2.5 py-1.5 text-xs">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#898596]">
              Release
            </span>
            <input
              type="number"
              aria-label="Minimum release year"
              min={defMin}
              max={maxYear}
              value={minYear}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (!Number.isNaN(v)) {
                  setReleaseYearRange([
                    Math.max(defMin, Math.min(v, maxYear)),
                    maxYear,
                  ]);
                }
              }}
              className="w-14 rounded bg-[#1E1A2B] px-1.5 py-0.5 text-center font-mono text-xs tabular-nums text-[#F3EFE8] focus:outline-none focus:ring-1 focus:ring-[#D7F36A]"
            />
            <span className="text-[#898596]">–</span>
            <input
              type="number"
              aria-label="Maximum release year"
              min={minYear}
              max={defMax}
              value={maxYear}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (!Number.isNaN(v)) {
                  setReleaseYearRange([
                    minYear,
                    Math.min(defMax, Math.max(v, minYear)),
                  ]);
                }
              }}
              className="w-14 rounded bg-[#1E1A2B] px-1.5 py-0.5 text-center font-mono text-xs tabular-nums text-[#F3EFE8] focus:outline-none focus:ring-1 focus:ring-[#D7F36A]"
            />
          </div>

          {/* Era Quick Presets (hidden on smaller screens to keep bar crisp) */}
          <div className="hidden items-center gap-1 xl:flex">
            {eraPresets.slice(1).map((preset) => {
              const active = isEraActive(preset.range);
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    setReleaseYearRange(
                      active ? defaultFilters.releaseYearRange : preset.range
                    )
                  }
                  className={`rounded-md border px-2 py-1.5 font-mono text-[11px] transition-colors ${
                    active
                      ? "border-[#D7F36A]/60 bg-[#D7F36A]/15 text-[#D7F36A]"
                      : "border-[#F3EFE8]/10 text-[#898596] hover:border-[#F3EFE8]/25 hover:text-[#F3EFE8]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Count + Reset */}
          <div className="ml-auto flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums text-[#898596]">
              <Filter className="h-3.5 w-3.5 text-[#D7F36A]" />
              <span>
                {isLoading ? (
                  "Loading..."
                ) : (
                  <>
                    <strong className="font-semibold text-[#F3EFE8]">
                      {filteredTitles.length.toLocaleString()}
                    </strong>
                    <span> / {allTitles.length.toLocaleString()}</span>
                  </>
                )}
              </span>
            </div>

            {activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF786B]/40 bg-[#FF786B]/10 px-2.5 py-1.5 text-xs font-medium text-[#FF786B] transition-colors hover:bg-[#FF786B]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF786B]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset ({activeFilterCount})</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Active filter chips row */}
        {activeFilterCount > 0 ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-[#F3EFE8]/10 pt-2.5">
            <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#898596]">
              Active Slice:
            </span>
            {filters.types.map((t) => (
              <button
                key={`type-${t}`}
                type="button"
                onClick={() => toggleType(t)}
                className="inline-flex items-center gap-1 rounded-full border border-[#D7F36A]/40 bg-[#D7F36A]/10 px-2.5 py-0.5 text-[11px] text-[#D7F36A] hover:bg-[#D7F36A]/20"
              >
                {t}
                <X className="h-3 w-3" />
              </button>
            ))}
            {filters.countries.map((c) => (
              <button
                key={`country-${c}`}
                type="button"
                onClick={() => toggleCountry(c)}
                className="inline-flex items-center gap-1 rounded-full border border-[#D7F36A]/35 bg-[#262136] px-2.5 py-0.5 text-[11px] text-[#F3EFE8] hover:border-[#D7F36A]"
              >
                {c}
                <X className="h-3 w-3 text-[#898596]" />
              </button>
            ))}
            {filters.genres.map((g) => (
              <button
                key={`genre-${g}`}
                type="button"
                onClick={() => toggleGenre(g)}
                className="inline-flex items-center gap-1 rounded-full border border-[#B8A7E8]/40 bg-[#B8A7E8]/10 px-2.5 py-0.5 text-[11px] text-[#B8A7E8] hover:bg-[#B8A7E8]/20"
              >
                {g}
                <X className="h-3 w-3" />
              </button>
            ))}
            {filters.ratings.map((r) => (
              <button
                key={`rating-${r}`}
                type="button"
                onClick={() => toggleRating(r)}
                className="inline-flex items-center gap-1 rounded-full border border-[#FF786B]/40 bg-[#FF786B]/10 px-2.5 py-0.5 text-[11px] text-[#FF786B] hover:bg-[#FF786B]/20"
              >
                {r}
                <X className="h-3 w-3" />
              </button>
            ))}
            {minYear !== defMin || maxYear !== defMax ? (
              <button
                type="button"
                onClick={() => setReleaseYearRange(defaultFilters.releaseYearRange)}
                className="inline-flex items-center gap-1 rounded-full border border-[#F3EFE8]/20 bg-[#262136] px-2.5 py-0.5 font-mono text-[11px] text-[#F3EFE8]"
              >
                {minYear}–{maxYear}
                <X className="h-3 w-3 text-[#898596]" />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
