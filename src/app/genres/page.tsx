"use client";

import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Info } from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";
import { computeGenreIntelligence } from "@/lib/analytics";
import { EditorialChartTooltip } from "@/components/ui/EditorialChartTooltip";
import { EmptySliceState } from "@/components/ui/EmptySliceState";
import { PageHeader } from "@/components/ui/PageHeader";
import { StoryCallout } from "@/components/ui/StoryCallout";

const LINE_PALETTE = [
  "#D7F36A",
  "#B8A7E8",
  "#FF786B",
  "#F3EFE8",
  "#7AD7C9",
  "#F4B860",
];

export default function GenreIntelligencePage() {
  const { filteredTitles, filters, toggleGenre, setGenres } = useCatalog();
  const [customTrendGenres, setCustomTrendGenres] = useState<string[]>([]);

  const intel = useMemo(
    () =>
      computeGenreIntelligence(
        filteredTitles,
        customTrendGenres.length > 0 ? customTrendGenres : undefined
      ),
    [filteredTitles, customTrendGenres]
  );

  const toggleTrendLine = (genre: string) => {
    setCustomTrendGenres((prev) => {
      const current = prev.length > 0 ? prev : intel.topTrendGenreNames;
      if (current.includes(genre)) {
        return current.length > 1 ? current.filter((g) => g !== genre) : current;
      }
      return [...current.slice(0, 5), genre];
    });
  };

  const leader = intel.top10Genres[0];

  return (
    <div className="space-y-8">
      <PageHeader
        chapter="CHAPTER 03"
        eyebrow="Genre Intelligence"
        title="Curatorial Taxonomy &"
        italicWord="Genre Trajectories"
        description="Analyzing Netflix's 42 official catalogue shelf tags — isolating how movies and serialized programming partition across international, dramatic, comedy, and documentary verticals."
        rightSlot={
          <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#1E1A2B] px-4 py-2.5 text-xs">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#898596]">
              Avg Genres / Title
            </div>
            <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#D7F36A]">
              {intel.avgGenresPerTitle}
            </div>
          </div>
        }
      />

      {filteredTitles.length === 0 ? (
        <EmptySliceState context="Genre Intelligence" />
      ) : (
        <>
          {/* Multi-tag Methodology Disclosure */}
          <div className="flex items-start gap-3 rounded-xl border border-[#B8A7E8]/25 bg-[#1E1A2B] px-4 py-3 text-xs text-[#F3EFE8]/85">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B8A7E8]" />
            <div>
              <strong className="font-semibold text-[#F3EFE8]">
                Zero Double-Counting Policy:
              </strong>{" "}
              {intel.multiGenreSharePct}% of titles in this slice carry 2 or more genre tags (
              {intel.totalGenreCredits.toLocaleString()} total tag credits across{" "}
              {filteredTitles.length.toLocaleString()} unique titles). Each genre row below counts distinct titles carrying that shelf tag; clicking a bar filters the global catalogue using exact set membership.
            </div>
          </div>

          {/* Top 10 Genres & Story */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="editorial-card p-6 lg:col-span-8">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D7F36A]">
                    Ranked Shelf Presence
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                    Top 10 Genres by Format Split
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-[#898596]">
                  Click bar to filter global catalogue
                </span>
              </div>

              <div className="h-[380px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={intel.top10Genres}
                    layout="vertical"
                    margin={{ top: 8, right: 20, left: 10, bottom: 8 }}
                  >
                    <CartesianGrid
                      stroke="rgba(243, 239, 232, 0.07)"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      tick={{ fill: "#898596", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="genre"
                      width={168}
                      tick={{ fill: "#F3EFE8", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<EditorialChartTooltip />} />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar
                      dataKey="movies"
                      name="Movies"
                      stackId="genre"
                      fill="#D7F36A"
                      isAnimationActive={false}
                      cursor="pointer"
                      onClick={(_bar, index) => {
                        const row = intel.top10Genres[index];
                        if (row?.genre) toggleGenre(row.genre);
                      }}
                    />
                    <Bar
                      dataKey="tvShows"
                      name="TV Shows"
                      stackId="genre"
                      fill="#B8A7E8"
                      radius={[0, 5, 5, 0]}
                      isAnimationActive={false}
                      cursor="pointer"
                      onClick={(_bar, index) => {
                        const row = intel.top10Genres[index];
                        if (row?.genre) toggleGenre(row.genre);
                      }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="flex flex-col gap-5 lg:col-span-4">
              <StoryCallout
                kicker="Taxonomy Architecture"
                headline={
                  leader
                    ? `${leader.genre} anchors ${leader.shareOfCatalogPct}% of active titles`
                    : "Genre concentration"
                }
                body={`Netflix partitions most genres strictly by format — "International Movies" (${intel.top10Genres[0]?.movies.toLocaleString() ?? 0}) and "International TV Shows" are tracked as separate shelf categories. Meanwhile, broad umbrella labels dominate multi-genre tagging alongside thematic genres such as Dramas, Comedies, and Documentaries.`}
                accent="lavender"
              />

              <div className="editorial-card p-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#898596]">
                  Genre Split Highlights
                </div>
                <div className="mt-3 space-y-3">
                  {intel.top10Genres.slice(0, 5).map((g) => (
                    <button
                      key={g.genre}
                      type="button"
                      onClick={() => toggleGenre(g.genre)}
                      className={`block w-full rounded-lg border px-3 py-2 text-left transition-colors ${
                        filters.genres.includes(g.genre)
                          ? "border-[#D7F36A]/60 bg-[#262136]"
                          : "border-[#F3EFE8]/10 bg-[#171421] hover:border-[#F3EFE8]/25"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="truncate font-medium text-[#F3EFE8]">
                          {g.genre}
                        </span>
                        <span className="font-mono tabular-nums text-[#D7F36A]">
                          {g.shareOfCatalogPct}%
                        </span>
                      </div>
                      <div className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-[#262136]">
                        <div
                          className="bg-[#D7F36A]"
                          style={{ width: `${g.movieSharePct}%` }}
                        />
                        <div
                          className="bg-[#B8A7E8]"
                          style={{ width: `${g.tvSharePct}%` }}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Genre Trends Over Time */}
          <section className="editorial-card p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FF786B]">
                  Temporal Trajectory
                </span>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                  Genre Additions Over Time
                </h2>
                <p className="mt-1 text-xs text-[#898596]">
                  Yearly title additions (by <code className="font-mono text-[#F3EFE8]">date_added</code>) for tracked genres. Toggle pills below to compare up to 6 shelves.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {intel.allGenres.slice(0, 14).map((g) => {
                const activeIdx = intel.topTrendGenreNames.indexOf(g.genre);
                const isActive = activeIdx !== -1;
                const color = isActive ? LINE_PALETTE[activeIdx % LINE_PALETTE.length] : undefined;
                return (
                  <button
                    key={g.genre}
                    type="button"
                    onClick={() => toggleTrendLine(g.genre)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                      isActive
                        ? "border-[#F3EFE8]/30 bg-[#262136] text-[#F3EFE8]"
                        : "border-[#F3EFE8]/10 bg-[#171421] text-[#898596] hover:text-[#F3EFE8]"
                    }`}
                  >
                    {isActive ? (
                      <span
                        className="mr-1.5 inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                    ) : null}
                    {g.genre}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={intel.genreTrendsByAddedYear}
                  margin={{ top: 10, right: 20, left: 0, bottom: 8 }}
                >
                  <CartesianGrid
                    stroke="rgba(243, 239, 232, 0.07)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="year"
                    tick={{ fill: "#898596", fontSize: 11 }}
                    axisLine={{ stroke: "rgba(243,239,232,0.12)" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#898596", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<EditorialChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  {intel.topTrendGenreNames.map((genreName, idx) => (
                    <Line
                      key={genreName}
                      type="monotone"
                      dataKey={genreName}
                      name={genreName}
                      stroke={LINE_PALETTE[idx % LINE_PALETTE.length]}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                      isAnimationActive={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Top Co-Occurring Genre Pairings */}
          {intel.topPairings.length > 0 ? (
            <section className="editorial-card p-6">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B8A7E8]">
                    Multi-Tag Synergy
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                    Top Co-Occurring Genre Pairings
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-[#898596]">
                  Distinct titles carrying both shelf labels · Click to filter
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {intel.topPairings.map((pair, idx) => {
                  const maxPair = intel.topPairings[0]?.count || 1;
                  const widthPct = Math.max(8, Math.round((pair.count / maxPair) * 100));
                  return (
                    <button
                      key={`${pair.genreA}-${pair.genreB}`}
                      type="button"
                      onClick={() => setGenres([pair.genreA, pair.genreB])}
                      className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-3.5 text-left transition-colors hover:border-[#D7F36A]/45"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-[#F3EFE8]">
                          <span className="mr-2 font-mono text-[10px] text-[#898596]">
                            0{idx + 1}
                          </span>
                          {pair.genreA} <span className="text-[#D7F36A]">×</span> {pair.genreB}
                        </span>
                        <span className="shrink-0 font-mono font-semibold tabular-nums text-[#D7F36A]">
                          {pair.count.toLocaleString()} ({pair.shareOfCatalogPct}%)
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#262136]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#B8A7E8] to-[#D7F36A]"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : null}

          {/* Complete Genre Distribution Ledger */}
          <section className="editorial-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#898596]">
                  Complete Taxonomy Matrix
                </span>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                  All {intel.uniqueGenres} Active Genres
                </h2>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#F3EFE8]/10 font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                    <th className="py-2.5 pr-4">Genre Shelf</th>
                    <th className="py-2.5 px-3 text-right">Titles</th>
                    <th className="py-2.5 px-3 text-right">Movies</th>
                    <th className="py-2.5 px-3 text-right">TV Shows</th>
                    <th className="py-2.5 px-3 text-right">Catalog %</th>
                    <th className="py-2.5 pl-3 text-right">Avg Release</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EFE8]/10">
                  {intel.allGenres.map((g) => {
                    const active = filters.genres.includes(g.genre);
                    return (
                      <tr
                        key={g.genre}
                        className={`transition-colors hover:bg-[#241F34]/70 ${
                          active ? "bg-[#262136]" : ""
                        }`}
                      >
                        <td className="py-2.5 pr-4">
                          <button
                            type="button"
                            onClick={() => toggleGenre(g.genre)}
                            className={`font-medium hover:text-[#D7F36A] ${
                              active ? "text-[#D7F36A]" : "text-[#F3EFE8]"
                            }`}
                          >
                            {g.genre}
                          </button>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums text-[#F3EFE8]">
                          {g.totalTitles.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#D7F36A]">
                          {g.movies.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#B8A7E8]">
                          {g.tvShows.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#898596]">
                          {g.shareOfCatalogPct}%
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[#898596]">
                          {g.avgReleaseYear}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
