"use client";

import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Globe2, Info, Search } from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";
import { computeGlobalMapMetrics } from "@/lib/analytics";
import { WorldChoroplethMap } from "@/components/charts/WorldChoroplethMap";
import { EditorialChartTooltip } from "@/components/ui/EditorialChartTooltip";
import { EmptySliceState } from "@/components/ui/EmptySliceState";
import { PageHeader } from "@/components/ui/PageHeader";
import { StoryCallout } from "@/components/ui/StoryCallout";

export default function GlobalContentMapPage() {
  const { filteredTitles, filters, toggleCountry, setCountries } = useCatalog();
  const [countrySearch, setCountrySearch] = useState("");
  const [compareCountries, setCompareCountries] = useState<string[]>([
    "United States",
    "India",
    "United Kingdom",
    "South Korea",
  ]);
  const [chartMode, setChartMode] = useState<"format" | "production">("format");

  const geo = useMemo(
    () => computeGlobalMapMetrics(filteredTitles),
    [filteredTitles]
  );

  const comparedRows = useMemo(() => {
    const byName = new Map(geo.countries.map((c) => [c.country, c]));
    return compareCountries
      .map((name) => byName.get(name))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [geo.countries, compareCountries]);

  const filteredDirectory = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return geo.countries;
    return geo.countries.filter(
      (c) =>
        c.country.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
    );
  }, [geo.countries, countrySearch]);

  const toggleCompare = (country: string) => {
    setCompareCountries((prev) => {
      if (prev.includes(country)) {
        return prev.length > 1 ? prev.filter((c) => c !== country) : prev;
      }
      return [...prev.slice(-3), country];
    });
  };

  const leader = geo.countries[0];
  const second = geo.countries[1];

  return (
    <div className="space-y-8">
      <PageHeader
        chapter="CHAPTER 04"
        eyebrow="Global Content Map"
        title="Territories, Co-Productions &"
        italicWord="Regional Footprint"
        description="Interactive choropleth atlas of Netflix title production origins across 122 territories — distinguishing solo domestic releases from cross-border co-productions."
        rightSlot={
          <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#1E1A2B] px-4 py-2.5 text-xs">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#898596]">
              Co-Production Share
            </div>
            <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#B8A7E8]">
              {geo.coProductionSharePct}%{" "}
              <span className="text-xs font-normal text-[#898596]">
                ({geo.coProductionCount.toLocaleString()} titles)
              </span>
            </div>
          </div>
        }
      />

      {filteredTitles.length === 0 ? (
        <EmptySliceState context="Global Content Map" />
      ) : (
        <>
          {/* Co-production accounting note */}
          <div className="flex items-start gap-3 rounded-xl border border-[#D7F36A]/25 bg-[#1E1A2B] px-4 py-3 text-xs text-[#F3EFE8]/85">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D7F36A]" />
            <div>
              <strong className="font-semibold text-[#F3EFE8]">
                Co-Production Attribution Note:
              </strong>{" "}
              {geo.titlesWithCountry.toLocaleString()} titles in this slice list at least one production country ({geo.totalCountryCredits.toLocaleString()} country credits due to {geo.coProductionCount.toLocaleString()} multi-country co-productions), while {geo.unspecifiedCountryCount.toLocaleString()} titles omit country metadata. Macro-region totals below deduplicate titles within each region.
            </div>
          </div>

          {/* Interactive World Choropleth Map */}
          <section className="editorial-card p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D7F36A]">
                  Interactive Territory Atlas
                </span>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                  Global Production Distribution
                </h2>
              </div>
              <div className="font-mono text-[11px] text-[#898596]">
                {geo.uniqueCountries} active countries · Click territory to filter
              </div>
            </div>

            <WorldChoroplethMap
              countries={geo.countries}
              selectedCountries={filters.countries}
              onToggleCountry={toggleCountry}
            />
          </section>

          {/* Top 15 Countries Bar Chart & Regional Breakdown */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="editorial-card p-6 lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#898596]">
                    Leading Supply Markets
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                    Top 15 Producing Countries
                  </h2>
                </div>

                <div className="inline-flex rounded-lg border border-[#F3EFE8]/10 bg-[#120F1B] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setChartMode("format")}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      chartMode === "format"
                        ? "bg-[#D7F36A] text-[#171421] font-medium"
                        : "text-[#898596] hover:text-[#F3EFE8]"
                    }`}
                  >
                    Movie / TV
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode("production")}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      chartMode === "production"
                        ? "bg-[#B8A7E8] text-[#171421] font-medium"
                        : "text-[#898596] hover:text-[#F3EFE8]"
                    }`}
                  >
                    Solo / Co-Prod
                  </button>
                </div>
              </div>

              <div className="h-[430px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={geo.top15Countries}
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
                      dataKey="country"
                      width={118}
                      tick={{ fill: "#F3EFE8", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<EditorialChartTooltip />} />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    {chartMode === "format" ? (
                      <>
                        <Bar
                          dataKey="movies"
                          name="Movies"
                          stackId="geo"
                          fill="#D7F36A"
                          isAnimationActive={false}
                          cursor="pointer"
                          onClick={(_bar, index) => {
                            const row = geo.top15Countries[index];
                            if (row?.country) toggleCountry(row.country);
                          }}
                        />
                        <Bar
                          dataKey="tvShows"
                          name="TV Shows"
                          stackId="geo"
                          fill="#B8A7E8"
                          radius={[0, 5, 5, 0]}
                          isAnimationActive={false}
                          cursor="pointer"
                          onClick={(_bar, index) => {
                            const row = geo.top15Countries[index];
                            if (row?.country) toggleCountry(row.country);
                          }}
                        />
                      </>
                    ) : (
                      <>
                        <Bar
                          dataKey="soloTitles"
                          name="Solo Domestic"
                          stackId="geo"
                          fill="#B8A7E8"
                          isAnimationActive={false}
                          cursor="pointer"
                          onClick={(_bar, index) => {
                            const row = geo.top15Countries[index];
                            if (row?.country) toggleCountry(row.country);
                          }}
                        />
                        <Bar
                          dataKey="coProductionTitles"
                          name="Co-Productions"
                          stackId="geo"
                          fill="#FF786B"
                          radius={[0, 5, 5, 0]}
                          isAnimationActive={false}
                          cursor="pointer"
                          onClick={(_bar, index) => {
                            const row = geo.top15Countries[index];
                            if (row?.country) toggleCountry(row.country);
                          }}
                        />
                      </>
                    )}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="flex flex-col gap-5 lg:col-span-5">
              <StoryCallout
                kicker="Supply Geography"
                headline={
                  leader
                    ? `${leader.country}${second ? ` & ${second.country}` : ""} anchor the top tier`
                    : "Geographic concentration"
                }
                body={`In this slice, ${leader?.country ?? "—"} appears on ${
                  leader?.totalTitles.toLocaleString() ?? 0
                } titles (${leader?.shareOfCatalogPct ?? 0}%)${
                  second
                    ? `, followed by ${second.country} (${second.totalTitles.toLocaleString()}, ${second.movieSharePct}% movies)`
                    : ""
                }. European hubs such as the UK and France exhibit higher co-production shares than India or South Korea, whose libraries consist predominantly of domestic productions.`}
                accent="coral"
              />

              <div className="editorial-card p-5">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#898596]">
                  <Globe2 className="h-3.5 w-3.5 text-[#B8A7E8]" />
                  Macro-Regional Output (Deduplicated)
                </div>
                <div className="mt-4 space-y-3">
                  {geo.regionalBreakdown.map((reg) => (
                    <div key={reg.region} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#F3EFE8]">
                          {reg.region}
                        </span>
                        <span className="font-mono tabular-nums text-[#898596]">
                          <strong className="text-[#F3EFE8]">
                            {reg.uniqueTitles.toLocaleString()}
                          </strong>{" "}
                          ({reg.sharePct}%)
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-[#262136]">
                        <div
                          className="h-full rounded-full bg-[#B8A7E8]"
                          style={{ width: `${Math.max(2, reg.sharePct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Country Comparison Studio & Full Territory Directory */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Country Comparison (5 cols) */}
            <div className="editorial-card p-6 lg:col-span-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D7F36A]">
                Side-by-Side Benchmark
              </span>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                Country Comparison Studio
              </h2>
              <p className="mt-1 text-xs text-[#898596]">
                Select up to 4 territories below to contrast format ratios, co-production rates, and runtime averages.
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {geo.top15Countries.slice(0, 12).map((c) => {
                  const active = compareCountries.includes(c.country);
                  return (
                    <button
                      key={`cmp-${c.country}`}
                      type="button"
                      onClick={() => toggleCompare(c.country)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                        active
                          ? "border-[#D7F36A]/60 bg-[#D7F36A]/15 text-[#D7F36A]"
                          : "border-[#F3EFE8]/10 bg-[#171421] text-[#898596] hover:text-[#F3EFE8]"
                      }`}
                    >
                      {c.country}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 space-y-3">
                {comparedRows.map((c) => (
                  <div
                    key={c.country}
                    className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => toggleCountry(c.country)}
                        className="font-display text-base font-semibold text-[#F3EFE8] hover:text-[#D7F36A]"
                      >
                        {c.country}
                      </button>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#D7F36A]">
                        {c.totalTitles.toLocaleString()} titles
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] text-[#898596]">
                      <div>
                        Movies:{" "}
                        <strong className="font-mono tabular-nums text-[#F3EFE8]">
                          {c.movieSharePct}%
                        </strong>
                      </div>
                      <div>
                        Co-Prod:{" "}
                        <strong className="font-mono tabular-nums text-[#B8A7E8]">
                          {c.totalTitles > 0
                            ? Math.round((c.coProductionTitles / c.totalTitles) * 100)
                            : 0}
                          %
                        </strong>
                      </div>
                      <div>
                        Avg Film:{" "}
                        <strong className="font-mono tabular-nums text-[#F3EFE8]">
                          {c.avgMovieDurationMinutes ?? "—"}m
                        </strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Full Territory Index Table (7 cols) */}
            <div className="editorial-card p-6 lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#898596]">
                    Territory Index
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                    All {geo.uniqueCountries} Territories
                  </h2>
                </div>

                <div className="relative w-full sm:w-56">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#898596]" />
                  <input
                    type="text"
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    placeholder="Filter country or region..."
                    className="w-full rounded-lg border border-[#F3EFE8]/10 bg-[#171421] py-1.5 pl-8 pr-3 text-xs text-[#F3EFE8] placeholder:text-[#898596] focus:border-[#D7F36A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="max-h-[420px] overflow-y-auto pr-1">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-[#1E1A2B]">
                    <tr className="border-b border-[#F3EFE8]/10 font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                      <th className="py-2.5 pr-3">Country</th>
                      <th className="py-2.5 px-2">Region</th>
                      <th className="py-2.5 px-2 text-right">Titles</th>
                      <th className="py-2.5 px-2 text-right">Movies</th>
                      <th className="py-2.5 px-2 text-right">TV</th>
                      <th className="py-2.5 pl-2 text-right">Co-Prod</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EFE8]/10">
                    {filteredDirectory.map((c) => {
                      const active = filters.countries.includes(c.country);
                      return (
                        <tr
                          key={c.country}
                          className={`hover:bg-[#241F34]/70 ${
                            active ? "bg-[#262136]" : ""
                          }`}
                        >
                          <td className="py-2 pr-3">
                            <button
                              type="button"
                              onClick={() => toggleCountry(c.country)}
                              className={`font-medium hover:text-[#D7F36A] ${
                                active ? "text-[#D7F36A]" : "text-[#F3EFE8]"
                              }`}
                            >
                              {c.country}
                            </button>
                          </td>
                          <td className="py-2 px-2 text-[#898596]">{c.region}</td>
                          <td className="py-2 px-2 text-right font-mono font-semibold tabular-nums text-[#F3EFE8]">
                            {c.totalTitles.toLocaleString()}
                          </td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums text-[#D7F36A]">
                            {c.movies.toLocaleString()}
                          </td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums text-[#B8A7E8]">
                            {c.tvShows.toLocaleString()}
                          </td>
                          <td className="py-2 pl-2 text-right font-mono tabular-nums text-[#FF786B]">
                            {c.coProductionTitles.toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Top Co-Production Corridors */}
          {geo.topCorridors.length > 0 ? (
            <section className="editorial-card p-6">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FF786B]">
                    Cross-Border Alliances
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                    Top Co-Production Corridors
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-[#898596]">
                  Bilateral partnerships across multi-country listings · Click to focus
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {geo.topCorridors.map((pair) => (
                  <button
                    key={`${pair.countryA}-${pair.countryB}`}
                    type="button"
                    onClick={() => setCountries([pair.countryA, pair.countryB])}
                    className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-3.5 text-left transition-colors hover:border-[#D7F36A]/45"
                  >
                    <div className="text-xs font-medium text-[#F3EFE8]">
                      {pair.countryA} <span className="text-[#FF786B]">↔</span>{" "}
                      {pair.countryB}
                    </div>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="font-display text-xl font-semibold tabular-nums text-[#D7F36A]">
                        {pair.count.toLocaleString()}
                      </span>
                      <span className="font-mono text-[10px] tabular-nums text-[#898596]">
                        {pair.movies}M · {pair.tvShows}TV
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
