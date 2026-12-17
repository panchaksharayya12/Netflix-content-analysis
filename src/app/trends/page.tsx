"use client";

import React, { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useCatalog } from "@/context/CatalogContext";
import { computeReleaseTrends } from "@/lib/analytics";
import { EditorialChartTooltip } from "@/components/ui/EditorialChartTooltip";
import { EmptySliceState } from "@/components/ui/EmptySliceState";
import { PageHeader } from "@/components/ui/PageHeader";
import { StoryCallout } from "@/components/ui/StoryCallout";

export default function ReleaseTrendsPage() {
  const { filteredTitles } = useCatalog();
  const [releaseWindow, setReleaseWindow] = useState<"modern" | "all">("modern");

  const trends = useMemo(
    () => computeReleaseTrends(filteredTitles),
    [filteredTitles]
  );

  const displayedReleaseYears = useMemo(() => {
    if (releaseWindow === "all") return trends.byReleaseYear;
    return trends.byReleaseYear.filter((row) => row.year >= 2000);
  }, [trends.byReleaseYear, releaseWindow]);

  const peakAdded = trends.peakAddedYear;
  const peakRelease = trends.peakReleaseYear;

  return (
    <div className="space-y-8">
      <PageHeader
        chapter="CHAPTER 05"
        eyebrow="Release & Catalogue Trends"
        title="Temporal Cadence &"
        italicWord="Decade Depth"
        description="Distinguishing when films and shows were originally produced (`release_year`) from when they entered Netflix's library (`date_added`), alongside monthly drop seasonality."
        rightSlot={
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#1E1A2B] px-4 py-2.5 text-xs">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                Peak Additions
              </div>
              <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-[#D7F36A]">
                {peakAdded ? `${peakAdded.year} (${peakAdded.total.toLocaleString()})` : "—"}
              </div>
            </div>
            <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#1E1A2B] px-4 py-2.5 text-xs">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                Peak Release Year
              </div>
              <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-[#B8A7E8]">
                {peakRelease
                  ? `${peakRelease.year} (${peakRelease.total.toLocaleString()})`
                  : "—"}
              </div>
            </div>
          </div>
        }
      />

      {filteredTitles.length === 0 ? (
        <EmptySliceState context="Release & Catalogue Trends" />
      ) : (
        <>
          {/* Titles Added Over Time + Callout */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="editorial-card min-w-0 overflow-hidden p-6 lg:col-span-8">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D7F36A]">
                    Platform Expansion
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                    Titles Added to Netflix Over Time
                  </h2>
                </div>
                {trends.undatedCount > 0 ? (
                  <span className="font-mono text-[11px] text-[#898596]">
                    Excludes {trends.undatedCount} titles missing date_added
                  </span>
                ) : null}
              </div>

              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={trends.byAddedYear}
                    margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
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
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar
                      dataKey="movies"
                      name="Movies Added"
                      stackId="added"
                      fill="#D7F36A"
                      isAnimationActive={false}
                    />
                    <Bar
                      dataKey="tvShows"
                      name="TV Shows Added"
                      stackId="added"
                      fill="#B8A7E8"
                      radius={[4, 4, 0, 0]}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-5 lg:col-span-4">
              <StoryCallout
                kicker="Catalogue Growth Curve"
                headline={
                  peakAdded
                    ? `Annual additions surged through ${peakAdded.year}`
                    : "Addition trajectory"
                }
                body={`Netflix's catalogue additions accelerated steeply after 2015, peaking at ${
                  peakAdded ? peakAdded.total.toLocaleString() : "—"
                } indexed additions in ${
                  peakAdded?.year ?? "—"
                }. Notice that 2021 represents a partial-year snapshot ending September 25, 2021, rather than a full calendar cycle.`}
                note="Observed 2020–2021 shifts coincide with both snapshot truncation and global production slowdowns — avoid attributing changes to a single factor."
                accent="lime"
              />

              <div className="editorial-card p-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#898596]">
                  TV Share in Recent Additions
                </div>
                <div className="mt-3 space-y-2">
                  {trends.byAddedYear.slice(-5).map((y) => (
                    <div
                      key={y.year}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="font-mono text-[#F3EFE8]">{y.year}</span>
                      <span className="font-mono tabular-nums text-[#898596]">
                        {y.total.toLocaleString()} added ·{" "}
                        <strong className="text-[#B8A7E8]">{y.tvSharePct}% TV</strong>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Titles by Release Year */}
          <section className="editorial-card min-w-0 overflow-hidden p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B8A7E8]">
                  Historical Release Footprint
                </span>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                  Titles by Original Release Year
                </h2>
              </div>

              <div className="inline-flex rounded-lg border border-[#F3EFE8]/10 bg-[#120F1B] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setReleaseWindow("modern")}
                  className={`rounded-md px-2.5 py-1 transition-colors ${
                    releaseWindow === "modern"
                      ? "bg-[#B8A7E8] font-medium text-[#171421]"
                      : "text-[#898596] hover:text-[#F3EFE8]"
                  }`}
                >
                  2000–2021 Zoom
                </button>
                <button
                  type="button"
                  onClick={() => setReleaseWindow("all")}
                  className={`rounded-md px-2.5 py-1 transition-colors ${
                    releaseWindow === "all"
                      ? "bg-[#D7F36A] font-medium text-[#171421]"
                      : "text-[#898596] hover:text-[#F3EFE8]"
                  }`}
                >
                  Full Archive (1925–2021)
                </button>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={displayedReleaseYears}
                  margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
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
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Area
                    type="monotone"
                    dataKey="movies"
                    name="Movies"
                    stackId="rel"
                    stroke="#D7F36A"
                    fill="#D7F36A"
                    fillOpacity={0.25}
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="tvShows"
                    name="TV Shows"
                    stackId="rel"
                    stroke="#B8A7E8"
                    fill="#B8A7E8"
                    fillOpacity={0.35}
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Monthly Seasonality + Decade Analysis */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="editorial-card min-w-0 overflow-hidden p-6 lg:col-span-6">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FF786B]">
                Monthly Cadence
              </span>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                Additions by Calendar Month
              </h2>
              <p className="mt-1 text-xs text-[#898596]">
                Aggregate volume added per calendar month across all indexed years.
              </p>

              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={trends.byAddedMonth}
                    margin={{ top: 10, right: 12, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid
                      stroke="rgba(243, 239, 232, 0.07)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="monthName"
                      tick={{ fill: "#898596", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#898596", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<EditorialChartTooltip />} />
                    <Bar
                      dataKey="movies"
                      name="Movies"
                      stackId="mon"
                      fill="#D7F36A"
                      isAnimationActive={false}
                    />
                    <Bar
                      dataKey="tvShows"
                      name="TV Shows"
                      stackId="mon"
                      fill="#FF786B"
                      radius={[4, 4, 0, 0]}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="editorial-card min-w-0 overflow-hidden p-6 lg:col-span-6">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#898596]">
                Release Decade Analysis
              </span>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                Catalogue Depth by Era
              </h2>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#F3EFE8]/10 font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                      <th className="py-2.5 pr-3">Decade</th>
                      <th className="py-2.5 px-2 text-right">Total</th>
                      <th className="py-2.5 px-2 text-right">Movies</th>
                      <th className="py-2.5 px-2 text-right">TV Shows</th>
                      <th className="py-2.5 pl-2 text-right">TV Share</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EFE8]/10">
                    {trends.byDecade.map((row) => (
                      <tr key={row.decade} className="hover:bg-[#241F34]/60">
                        <td className="py-2.5 pr-3 font-mono font-medium text-[#F3EFE8]">
                          {row.decade}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono font-semibold tabular-nums text-[#F3EFE8]">
                          {row.total.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums text-[#D7F36A]">
                          {row.movies.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums text-[#B8A7E8]">
                          {row.tvShows.toLocaleString()}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-mono tabular-nums text-[#898596]">
                          {row.tvSharePct}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Vintage Cohort Matrix Heatmap */}
          <section className="editorial-card p-6">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D7F36A]">
                  Acquisition Cohort Matrix
                </span>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                  Release Vintage × Addition Year Heatmap (2015–2021)
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[#898596]">
                Distinct titles added by original release era
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-separate border-spacing-1.5 text-xs">
                <thead>
                  <tr className="font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                    <th className="py-1.5 pr-3 text-left">Release Era</th>
                    {trends.cohortYears.map((yr) => (
                      <th key={yr} className="py-1.5 text-center">
                        {yr}
                      </th>
                    ))}
                    <th className="py-1.5 pl-3 text-right">Row Total</th>
                  </tr>
                </thead>
                <tbody>
                  {trends.cohortMatrix.map((row) => (
                    <tr key={row.releaseEra}>
                      <td className="py-1.5 pr-3 font-mono font-medium text-[#F3EFE8]">
                        {row.releaseEra}
                      </td>
                      {trends.cohortYears.map((yr) => {
                        const count = row.countsByAddedYear[yr] ?? 0;
                        const intensity =
                          trends.cohortMaxCell > 0
                            ? count / trends.cohortMaxCell
                            : 0;
                        const bg =
                          count === 0
                            ? "rgba(38, 33, 54, 0.35)"
                            : intensity > 0.65
                              ? "rgba(215, 243, 106, 0.85)"
                              : intensity > 0.35
                                ? "rgba(184, 167, 232, 0.65)"
                                : intensity > 0.12
                                  ? "rgba(184, 167, 232, 0.30)"
                                  : "rgba(38, 33, 54, 0.9)";
                        const textColor =
                          intensity > 0.55 ? "#171421" : "#F3EFE8";
                        return (
                          <td
                            key={`${row.releaseEra}-${yr}`}
                            className="rounded-md px-2 py-2.5 text-center font-mono text-[11px] font-medium tabular-nums"
                            style={{ backgroundColor: bg, color: textColor }}
                          >
                            {count > 0 ? count.toLocaleString() : "·"}
                          </td>
                        );
                      })}
                      <td className="py-1.5 pl-3 text-right font-mono font-semibold tabular-nums text-[#D7F36A]">
                        {row.total.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
