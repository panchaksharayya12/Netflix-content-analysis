"use client";

import React, { useMemo, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import worldAtlas from "world-atlas/countries-110m.json";
import type { CountryMetricItem } from "@/lib/types";

interface WorldChoroplethMapProps {
  countries: CountryMetricItem[];
  selectedCountries: string[];
  onToggleCountry: (country: string) => void;
}

interface TooltipState {
  x: number;
  y: number;
  name: string;
  stats: CountryMetricItem | null;
}

export function WorldChoroplethMap({
  countries,
  selectedCountries,
  onToggleCountry,
}: WorldChoroplethMapProps) {
  const [hover, setHover] = useState<TooltipState | null>(null);

  const countryByIso = useMemo(() => {
    const map = new Map<string, CountryMetricItem>();
    for (const item of countries) {
      if (item.isoNumeric) {
        map.set(item.isoNumeric, item);
      }
    }
    return map;
  }, [countries]);

  const maxCount = useMemo(
    () => Math.max(1, ...countries.map((c) => c.totalTitles)),
    [countries]
  );

  const selectedSet = useMemo(() => new Set(selectedCountries), [selectedCountries]);

  const features = useMemo(() => {
    const topology = worldAtlas as unknown as Topology<{
      countries: GeometryCollection<{ name: string }>;
    }>;
    const geo = feature(topology, topology.objects.countries);
    // Exclude Antarctica (010) for cleaner cinematic framing
    return geo.features.filter((f) => String(f.id) !== "010");
  }, []);

  const { pathGenerator, paths } = useMemo(() => {
    const projection = geoNaturalEarth1().scale(175).translate([460, 235]);
    const generator = geoPath(projection);
    const computed = features.map((feat) => ({
      id: String(feat.id ?? ""),
      atlasName: feat.properties?.name ?? "Territory",
      d: generator(feat) ?? "",
    }));
    return { pathGenerator: generator, paths: computed };
  }, [features]);

  void pathGenerator;

  const getFill = (stats: CountryMetricItem | undefined, isSelected: boolean) => {
    if (isSelected) return "#FF786B";
    if (!stats || stats.totalTitles === 0) return "#221D31";
    // Log scale gives clear separation across 1..3,690 title range
    const ratio = Math.log10(stats.totalTitles + 1) / Math.log10(maxCount + 1);
    if (ratio > 0.8) return "#D7F36A";
    if (ratio > 0.6) return "#B8A7E8";
    if (ratio > 0.4) return "#7E6CC4";
    if (ratio > 0.2) return "#53448B";
    return "#352C59";
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-[#F3EFE8]/10 bg-[#13101D]">
      <svg
        viewBox="0 0 920 440"
        className="h-auto w-full select-none"
        role="img"
        aria-label="Interactive global choropleth map of Netflix title production territories"
      >
        <rect x="0" y="0" width="920" height="440" fill="#13101D" />

        {/* Subtle longitude/latitude reference hairlines */}
        <g stroke="rgba(243, 239, 232, 0.04)" strokeWidth="0.75">
          <line x1="0" y1="220" x2="920" y2="220" />
          <line x1="460" y1="0" x2="460" y2="440" />
        </g>

        <g>
          {paths.map((item) => {
            const stats = countryByIso.get(item.id);
            const isSelected = stats ? selectedSet.has(stats.country) : false;
            const fill = getFill(stats, isSelected);
            const interactive = Boolean(stats);

            return (
              <path
                key={`${item.id}-${item.atlasName}`}
                d={item.d}
                fill={fill}
                stroke={isSelected ? "#F3EFE8" : "#171421"}
                strokeWidth={isSelected ? 1.2 : 0.65}
                className={
                  interactive
                    ? "cursor-pointer transition-opacity duration-150 hover:opacity-85"
                    : "opacity-85"
                }
                onMouseMove={(e) => {
                  const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                  if (!rect) return;
                  setHover({
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                    name: stats?.country ?? item.atlasName,
                    stats: stats ?? null,
                  });
                }}
                onMouseLeave={() => setHover(null)}
                onClick={() => {
                  if (stats) {
                    onToggleCountry(stats.country);
                  }
                }}
              />
            );
          })}
        </g>
      </svg>

      {/* Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F3EFE8]/10 bg-[#171421]/90 px-4 py-2.5 text-[11px] text-[#898596]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono uppercase tracking-wider">Title Volume:</span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#221D31] border border-[#F3EFE8]/15" />
            0
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#352C59]" />
            Low
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#7E6CC4]" />
            Moderate
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#B8A7E8]" />
            High
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#D7F36A]" />
            Top Tier
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#FF786B]" />
            Selected
          </span>
        </div>
        <span className="font-mono text-[10px]">
          Click any shaded country to filter dashboard
        </span>
      </div>

      {/* Hover Tooltip */}
      {hover ? (
        <div
          className="pointer-events-none absolute z-20 w-56 rounded-xl border border-[#F3EFE8]/15 bg-[#120F1B]/95 p-3 shadow-card"
          style={{
            left: Math.min(Math.max(hover.x + 14, 12), 540),
            top: Math.max(hover.y - 78, 12),
          }}
        >
          <div className="font-display text-sm font-semibold text-[#F3EFE8]">
            {hover.name}
          </div>
          {hover.stats ? (
            <div className="mt-1.5 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-[#898596]">Total Titles</span>
                <span className="font-mono font-semibold tabular-nums text-[#D7F36A]">
                  {hover.stats.totalTitles.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#898596]">Movies / TV</span>
                <span className="font-mono tabular-nums text-[#F3EFE8]">
                  {hover.stats.movies.toLocaleString()} / {hover.stats.tvShows.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#898596]">Co-Productions</span>
                <span className="font-mono tabular-nums text-[#B8A7E8]">
                  {hover.stats.coProductionTitles.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#898596]">Catalog Share</span>
                <span className="font-mono tabular-nums text-[#F3EFE8]">
                  {hover.stats.shareOfCatalogPct}%
                </span>
              </div>
            </div>
          ) : (
            <p className="mt-1 text-[11px] text-[#898596]">
              No titles attributed in active slice
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
