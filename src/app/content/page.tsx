"use client";

import React, { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useCatalog } from "@/context/CatalogContext";
import { computeContentAnalysis } from "@/lib/analytics";
import { EditorialChartTooltip } from "@/components/ui/EditorialChartTooltip";
import { EmptySliceState } from "@/components/ui/EmptySliceState";
import { PageHeader } from "@/components/ui/PageHeader";
import { StoryCallout } from "@/components/ui/StoryCallout";

export default function ContentAnalysisPage() {
  const { filteredTitles, toggleRating, filters, setSelectedTitle } = useCatalog();

  const analysis = useMemo(
    () => computeContentAnalysis(filteredTitles),
    [filteredTitles]
  );

  const selectedRatingSet = new Set(filters.ratings);
  const topRating = analysis.ratingDistribution[0];
  const matureTier = analysis.maturityTiers.find((t) => t.tier === "Mature & Adult");

  return (
    <div className="space-y-8">
      <PageHeader
        chapter="CHAPTER 02"
        eyebrow="Content Analysis"
        title="Format Architecture,"
        italicWord="Ratings & Runtime"
        description="Structural comparison between standalone films and serialized shows — inspecting maturity certification tiers, feature-length distribution, season depth, and acquisition lag."
      />

      {filteredTitles.length === 0 ? (
        <EmptySliceState context="Content Analysis" />
      ) : (
        <>
          {/* Maturity Tier Strip + Archival Cinema Still Briefing */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {analysis.maturityTiers.map((tier, idx) => {
                const accents = ["#FF786B", "#D7F36A", "#B8A7E8", "#898596"];
                const color = accents[idx % accents.length];
                return (
                  <div
                    key={tier.tier}
                    className="editorial-card flex flex-col justify-between p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#898596]">
                        {tier.tier}
                      </span>
                      <span
                        className="font-mono text-xs font-semibold tabular-nums"
                        style={{ color }}
                      >
                        {tier.sharePct}%
                      </span>
                    </div>
                    <div className="mt-2 font-display text-3xl font-semibold tabular-nums text-[#F3EFE8]">
                      {tier.total.toLocaleString()}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-[#F3EFE8]/10 pt-2.5 font-mono text-[11px] tabular-nums text-[#898596]">
                      <span>Movies: {tier.movies.toLocaleString()}</span>
                      <span>TV: {tier.tvShows.toLocaleString()}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col justify-between gap-4 lg:col-span-5">
              <div className="editorial-card overflow-hidden">
                <div className="relative h-32 w-full bg-[#120F1B]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/cinema-projector.jpg"
                    alt="Vintage 35mm cinema projector illuminating projection booth"
                    className="h-full w-full object-cover opacity-85"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(18,15,27,0.15) 0%, rgba(30,26,43,0.98) 100%)",
                    }}
                  />
                  <div className="absolute bottom-2.5 left-4 font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7F36A]">
                    35mm Gauge · Runtime & Format Audit
                  </div>
                </div>
                <div className="p-5 pt-2">
                  <StoryCallout
                    kicker="Maturity & Format Signal"
                    headline={`${
                      topRating ? `${topRating.rating} leads all classifications` : "Rating profile"
                    } (${matureTier?.sharePct ?? 0}% Mature/Adult)`}
                    body={`Mature ratings (TV-MA, R, NC-17) represent ${
                      matureTier?.sharePct ?? 0
                    }% of the filtered catalogue. On the serialized side, ${
                      analysis.tvSeasonStats.oneSeasonSharePct
                    }% of TV listings carry a single season.`}
                    note="Click any bar in the rating chart below to filter the dashboard by that rating."
                    accent="coral"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Rating Distribution Chart */}
          <section className="editorial-card p-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#898596]">
                  Classification Breakdown
                </span>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                  Rating Distribution by Format
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[#898596]">
                Click a rating bar to toggle filter
              </span>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analysis.ratingDistribution}
                  margin={{ top: 10, right: 16, left: 0, bottom: 20 }}
                >
                  <CartesianGrid
                    stroke="rgba(243, 239, 232, 0.07)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="rating"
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
                  <Legend wrapperStyle={{ fontSize: "12px", color: "#F3EFE8" }} />
                  <Bar
                    dataKey="movies"
                    name="Movies"
                    stackId="rating"
                    fill="#D7F36A"
                    radius={[0, 0, 0, 0]}
                    isAnimationActive={false}
                    cursor="pointer"
                    onClick={(_bar, index) => {
                      const row = analysis.ratingDistribution[index];
                      if (row?.rating) toggleRating(row.rating);
                    }}
                  >
                    {analysis.ratingDistribution.map((entry) => (
                      <Cell
                        key={`m-${entry.rating}`}
                        fillOpacity={
                          selectedRatingSet.size === 0 ||
                          selectedRatingSet.has(entry.rating)
                            ? 1
                            : 0.3
                        }
                      />
                    ))}
                  </Bar>
                  <Bar
                    dataKey="tvShows"
                    name="TV Shows"
                    stackId="rating"
                    fill="#B8A7E8"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                    cursor="pointer"
                    onClick={(_bar, index) => {
                      const row = analysis.ratingDistribution[index];
                      if (row?.rating) toggleRating(row.rating);
                    }}
                  >
                    {analysis.ratingDistribution.map((entry) => (
                      <Cell
                        key={`tv-${entry.rating}`}
                        fillOpacity={
                          selectedRatingSet.size === 0 ||
                          selectedRatingSet.has(entry.rating)
                            ? 1
                            : 0.3
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Duration Analysis: Movie Runtimes + TV Seasons */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="editorial-card p-6 lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D7F36A]">
                    Feature Film Runtime
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                    Movie Duration Distribution
                  </h2>
                </div>
                <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-[#898596]">
                  <span>Mean: {analysis.movieDurationStats.mean}m</span>
                  <span>Median: {analysis.movieDurationStats.median}m</span>
                </div>
              </div>

              {analysis.movieDurationStats.count === 0 ? (
                <p className="mt-8 text-sm text-[#898596]">
                  No Movies included in the active filter selection.
                </p>
              ) : (
                <>
                  <div className="mt-5 h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={analysis.movieDurationBuckets}
                        margin={{ top: 10, right: 12, left: 0, bottom: 5 }}
                      >
                        <CartesianGrid
                          stroke="rgba(243, 239, 232, 0.07)"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="bucket"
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
                        <Bar
                          dataKey="count"
                          name="Movies"
                          fill="#D7F36A"
                          radius={[6, 6, 0, 0]}
                          isAnimationActive={false}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#F3EFE8]/10 pt-4 text-xs sm:grid-cols-4">
                    <div>
                      <div className="font-mono text-[10px] uppercase text-[#898596]">
                        IQR (P25–P75)
                      </div>
                      <div className="mt-1 font-mono font-semibold tabular-nums text-[#F3EFE8]">
                        {analysis.movieDurationStats.p25}–{analysis.movieDurationStats.p75} min
                      </div>
                    </div>
                    <div>
                      <div className="font-mono text-[10px] uppercase text-[#898596]">
                        Range
                      </div>
                      <div className="mt-1 font-mono font-semibold tabular-nums text-[#F3EFE8]">
                        {analysis.movieDurationStats.min}–{analysis.movieDurationStats.max} min
                      </div>
                    </div>
                    {analysis.movieDurationStats.shortestMovie ? (
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedTitle(analysis.movieDurationStats.shortestMovie)
                        }
                        className="text-left hover:text-[#D7F36A]"
                      >
                        <div className="font-mono text-[10px] uppercase text-[#898596]">
                          Shortest Film
                        </div>
                        <div className="mt-1 truncate font-medium text-[#D7F36A]">
                          {analysis.movieDurationStats.shortestMovie.title} (
                          {analysis.movieDurationStats.shortestMovie.durationMinutes}m)
                        </div>
                      </button>
                    ) : null}
                    {analysis.movieDurationStats.longestMovie ? (
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedTitle(analysis.movieDurationStats.longestMovie)
                        }
                        className="text-left hover:text-[#FF786B]"
                      >
                        <div className="font-mono text-[10px] uppercase text-[#898596]">
                          Longest Film
                        </div>
                        <div className="mt-1 truncate font-medium text-[#FF786B]">
                          {analysis.movieDurationStats.longestMovie.title} (
                          {analysis.movieDurationStats.longestMovie.durationMinutes}m)
                        </div>
                      </button>
                    ) : null}
                  </div>
                </>
              )}
            </div>

            <div className="editorial-card p-6 lg:col-span-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B8A7E8]">
                    Series Longevity
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                    TV Show Season Depth
                  </h2>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#898596]">
                  Mean: {analysis.tvSeasonStats.mean} seasons
                </span>
              </div>

              {analysis.tvSeasonStats.count === 0 ? (
                <p className="mt-8 text-sm text-[#898596]">
                  No TV Shows included in the active filter selection.
                </p>
              ) : (
                <>
                  <div className="mt-5 h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={analysis.tvSeasonBreakdown}
                        layout="vertical"
                        margin={{ top: 6, right: 20, left: 10, bottom: 6 }}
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
                          dataKey="label"
                          width={82}
                          tick={{ fill: "#F3EFE8", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip content={<EditorialChartTooltip />} />
                        <Bar
                          dataKey="count"
                          name="TV Shows"
                          fill="#B8A7E8"
                          radius={[0, 6, 6, 0]}
                          isAnimationActive={false}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#F3EFE8]/10 pt-4 text-xs">
                    <div>
                      <div className="font-mono text-[10px] uppercase text-[#898596]">
                        Single-Season Share
                      </div>
                      <div className="mt-1 font-mono font-semibold tabular-nums text-[#B8A7E8]">
                        {analysis.tvSeasonStats.oneSeasonSharePct}%
                      </div>
                    </div>
                    {analysis.tvSeasonStats.longestShow ? (
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedTitle(analysis.tvSeasonStats.longestShow)
                        }
                        className="min-w-0 text-right hover:text-[#D7F36A]"
                      >
                        <div className="font-mono text-[10px] uppercase text-[#898596]">
                          Longest Series
                        </div>
                        <div className="mt-1 truncate font-medium text-[#F3EFE8]">
                          {analysis.tvSeasonStats.longestShow.title} (
                          {analysis.tvSeasonStats.longestShow.seasons} seasons)
                        </div>
                      </button>
                    ) : null}
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Movie Runtime Evolution Across Decades + Format Matrix + Acquisition Lag */}
          {analysis.decadeRuntimeTrend.length > 0 ? (
            <section className="editorial-card p-6">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D7F36A]">
                    Historical Pacing
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                    Movie Runtime Evolution by Release Decade
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-[#898596]">
                  Mean vs. Median feature length (minutes)
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={analysis.decadeRuntimeTrend}
                    margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid
                      stroke="rgba(243, 239, 232, 0.07)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="decade"
                      tick={{ fill: "#898596", fontSize: 11 }}
                      axisLine={{ stroke: "rgba(243,239,232,0.12)" }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={["auto", "auto"]}
                      tick={{ fill: "#898596", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={
                        <EditorialChartTooltip
                          valueFormatter={(val) => `${val} min`}
                        />
                      }
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Line
                      type="monotone"
                      dataKey="meanMinutes"
                      name="Mean Runtime"
                      stroke="#D7F36A"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="medianMinutes"
                      name="Median Runtime"
                      stroke="#B8A7E8"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      dot={{ r: 3 }}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          ) : null}

          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="editorial-card p-6 lg:col-span-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#898596]">
                Side-by-Side Breakdown
              </span>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                Movie & TV Show Profiles
              </h2>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#F3EFE8]/10 font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                      <th className="py-2.5 pr-3">Metric</th>
                      <th className="py-2.5 px-3 text-[#D7F36A]">Movies</th>
                      <th className="py-2.5 pl-3 text-[#B8A7E8]">TV Shows</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EFE8]/10">
                    {analysis.typeComparison.map((row) => (
                      <tr key={row.metric}>
                        <td className="py-3 pr-3 font-medium text-[#F3EFE8]/90">
                          {row.metric}
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums text-[#F3EFE8]">
                          {row.movieValue}
                        </td>
                        <td className="py-3 pl-3 font-mono tabular-nums text-[#F3EFE8]">
                          {row.tvValue}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="editorial-card p-6 lg:col-span-7">
              <div className="mb-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FF786B]">
                  Acquisition Window
                </span>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                  Release-to-Netflix Addition Lag
                </h2>
                <p className="mt-1 text-xs text-[#898596]">
                  Years elapsed between original release year and Netflix catalogue addition date (for dated entries).
                </p>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analysis.releaseToAddLag}
                    margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid
                      stroke="rgba(243, 239, 232, 0.07)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="bucket"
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
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar
                      dataKey="movies"
                      name="Movies"
                      fill="#D7F36A"
                      radius={[4, 4, 0, 0]}
                      isAnimationActive={false}
                    />
                    <Bar
                      dataKey="tvShows"
                      name="TV Shows"
                      fill="#B8A7E8"
                      radius={[4, 4, 0, 0]}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
