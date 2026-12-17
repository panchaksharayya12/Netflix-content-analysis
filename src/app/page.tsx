"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { ArrowRight, Film, Globe2, Layers, Tv } from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";
import {
  computeContentAnalysis,
  computeGenreIntelligence,
  computeGlobalMapMetrics,
  computeOverviewMetrics,
  computeReleaseTrends,
} from "@/lib/analytics";
import { EditorialChartTooltip } from "@/components/ui/EditorialChartTooltip";
import { EditorialKpiCard } from "@/components/ui/EditorialKpiCard";
import { EmptySliceState } from "@/components/ui/EmptySliceState";
import { PageHeader } from "@/components/ui/PageHeader";
import { PosterTitleCard } from "@/components/ui/PosterTitleCard";
import { RadialGauge } from "@/components/ui/RadialGauge";
import { StoryCallout } from "@/components/ui/StoryCallout";

export default function CinematicOverviewPage() {
  const { filteredTitles, setSelectedTitle, toggleType, filters } = useCatalog();

  const overview = useMemo(
    () => computeOverviewMetrics(filteredTitles, 9),
    [filteredTitles]
  );
  const contentSummary = useMemo(
    () => computeContentAnalysis(filteredTitles),
    [filteredTitles]
  );
  const genreSummary = useMemo(
    () => computeGenreIntelligence(filteredTitles),
    [filteredTitles]
  );
  const geoSummary = useMemo(
    () => computeGlobalMapMetrics(filteredTitles),
    [filteredTitles]
  );
  const trendsSummary = useMemo(
    () => computeReleaseTrends(filteredTitles),
    [filteredTitles]
  );

  const pieData = [
    { name: "Movies", value: overview.movies, color: "#D7F36A" },
    { name: "TV Shows", value: overview.tvShows, color: "#B8A7E8" },
  ];

  const topGenre = genreSummary.top10Genres[0];
  const topCountry = geoSummary.countries[0];
  const peakYear = trendsSummary.peakAddedYear;
  const matureShare =
    contentSummary.maturityTiers.find((t) => t.tier === "Mature & Adult")?.sharePct ?? 0;

  const [featuredRecent, ...galleryRecent] = overview.recentlyAdded;

  return (
    <div className="space-y-8">
      <PageHeader
        chapter="CHAPTER 01"
        eyebrow="Cinematic Overview"
        title="The Netflix Archive"
        italicWord="in Relief"
        description="A high-level structural reading of Netflix's deduplicated catalogue metadata — balancing feature-length cinema against serialized programming across 122 producing territories."
        rightSlot={
          <Link
            href="/explorer"
            className="inline-flex items-center gap-2 rounded-xl border border-[#D7F36A]/45 bg-[#D7F36A]/10 px-4 py-2.5 text-xs font-medium text-[#D7F36A] transition-colors hover:bg-[#D7F36A]/20"
          >
            <span>Browse Full Catalogue</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      {/* Monumental Exhibition Banner + Hero Screening Room Photography */}
      <section
        aria-label="Exhibition banner"
        className="editorial-card overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#898596]">
              <span>ARCHIVE EDITION · VOL. II</span>
              <span className="text-[#D7F36A]">CATALOGUE INTELLIGENCE</span>
            </div>

            <div className="my-5">
              <div className="font-display text-4xl font-bold leading-none tracking-tight text-[#D7F36A]/90 tabular-nums sm:text-5xl">
                1925 — 2021
              </div>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F3EFE8] sm:text-3xl">
                Ninety-Six Years of Film & Serialized Culture
              </h2>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#898596]">
                Every KPI, chart, and dossier card across these seven chapters is calculated live from{" "}
                <strong className="text-[#F3EFE8]">
                  {overview.totalTitles.toLocaleString()}
                </strong>{" "}
                deduplicated titles in the active slice — without fabricated viewing hours or revenue proxies.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <RadialGauge
                label="Movies"
                sublabel={`${overview.movies.toLocaleString()} films`}
                percentage={overview.movieSharePct}
                color="#D7F36A"
                size={74}
              />
              <RadialGauge
                label="TV Shows"
                sublabel={`${overview.tvShows.toLocaleString()} series`}
                percentage={overview.tvShowSharePct}
                color="#B8A7E8"
                size={74}
              />
              <RadialGauge
                label="Mature Tier"
                sublabel="TV-MA / R / NC-17"
                percentage={matureShare}
                color="#FF786B"
                size={74}
              />
              <RadialGauge
                label="Multi-Genre"
                sublabel="2+ genre shelves"
                percentage={genreSummary.multiGenreSharePct}
                color="#D7F36A"
                size={74}
              />
            </div>
          </div>

          <div className="relative min-h-[250px] overflow-hidden border-t border-[#F3EFE8]/10 bg-[#120F1B] lg:col-span-5 lg:border-l lg:border-t-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero-screening.jpg"
              alt="Atmospheric cinema screening auditorium with 35mm projector beam"
              className="h-full w-full object-cover opacity-90"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(30,26,43,0.75) 0%, rgba(18,15,27,0.18) 38%, rgba(18,15,27,0.65) 100%)",
              }}
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-[#F3EFE8]/15 bg-[#120F1B]/85 px-3.5 py-2.5 text-xs">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#D7F36A]">
                  Screening Room Dossier
                </div>
                <div className="text-[#F3EFE8]">
                  Active Archive Coverage: {overview.uniqueCountries} Countries
                </div>
              </div>
              <Link
                href="/insights"
                className="font-mono text-[11px] text-[#B8A7E8] hover:text-[#D7F36A]"
              >
                Audit →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {filteredTitles.length === 0 ? (
        <EmptySliceState context="Cinematic Overview" />
      ) : (
        <>
          {/* Primary 6 KPI Grid */}
          <section
            aria-label="Key catalogue indicators"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            <EditorialKpiCard
              indexLabel="KPI · 01"
              label="Total Titles"
              value={overview.totalTitles}
              accent="lime"
              badge="Deduplicated"
              footnote="Unique catalogue titles in active filter slice (4 duplicate listings removed during preparation)."
            />

            <EditorialKpiCard
              indexLabel="KPI · 02"
              label="Movies"
              value={overview.movies}
              accent="lime"
              badge={`${overview.movieSharePct}%`}
              footnote={`Feature films and stand-up/documentary specials. Median runtime: ${overview.medianMovieDurationMinutes} min.`}
            />

            <EditorialKpiCard
              indexLabel="KPI · 03"
              label="TV Shows"
              value={overview.tvShows}
              accent="lavender"
              badge={`${overview.tvShowSharePct}%`}
              footnote={`Serialized programming averaging ${overview.avgTvSeasons} seasons per listed series.`}
            />

            <EditorialKpiCard
              indexLabel="KPI · 04"
              label="Countries"
              value={overview.uniqueCountries}
              accent="coral"
              badge={`${overview.coProductionCount.toLocaleString()} Co-Prods`}
              footnote={`Distinct producing territories represented; ${overview.unspecifiedCountryCount.toLocaleString()} titles omit country metadata.`}
            />

            <EditorialKpiCard
              indexLabel="KPI · 05"
              label="Unique Genres"
              value={overview.uniqueGenres}
              accent="lavender"
              badge={`${genreSummary.avgGenresPerTitle} tags/title`}
              footnote={`Distinct Netflix genre shelves; led by "${topGenre?.genre ?? "—"}".`}
            />

            <EditorialKpiCard
              indexLabel="KPI · 06"
              label="Average Movie Duration"
              value={overview.avgMovieDurationMinutes}
              decimals={1}
              suffix=" min"
              accent="coral"
              badge={`Median ${overview.medianMovieDurationMinutes}m`}
              footnote="Mean runtime across Movies with parsed minute lengths (excludes serialized TV)."
            />
          </section>

          {/* Asymmetric 12-Column Editorial Spread */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Movie vs TV Show Distribution (7 cols) */}
            <div className="editorial-card flex flex-col justify-between p-6 lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#898596]">
                    Format Equilibrium
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                    Movie vs. TV Show Distribution
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleType("Movie")}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                      filters.types.includes("Movie")
                        ? "border-[#D7F36A] bg-[#D7F36A]/15 text-[#D7F36A]"
                        : "border-[#F3EFE8]/15 text-[#898596] hover:text-[#F3EFE8]"
                    }`}
                  >
                    <Film className="h-3 w-3" />
                    Filter Movies
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleType("TV Show")}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                      filters.types.includes("TV Show")
                        ? "border-[#B8A7E8] bg-[#B8A7E8]/15 text-[#B8A7E8]"
                        : "border-[#F3EFE8]/15 text-[#898596] hover:text-[#F3EFE8]"
                    }`}
                  >
                    <Tv className="h-3 w-3" />
                    Filter TV Shows
                  </button>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
                <div className="relative h-60 sm:col-span-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={64}
                        outerRadius={94}
                        paddingAngle={3}
                        stroke="none"
                        isAnimationActive={false}
                      >
                        {pieData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<EditorialChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#898596]">
                      Movie : TV
                    </span>
                    <span className="mt-0.5 font-display text-2xl font-semibold tabular-nums text-[#F3EFE8]">
                      {overview.tvShows > 0
                        ? `${(overview.movies / overview.tvShows).toFixed(2)} : 1`
                        : "Movies Only"}
                    </span>
                  </div>
                </div>

                <div className="space-y-4 sm:col-span-6">
                  <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-4">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-xs font-medium text-[#F3EFE8]">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#D7F36A]" />
                        Movies
                      </span>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#D7F36A]">
                        {overview.movieSharePct}%
                      </span>
                    </div>
                    <div className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-[#F3EFE8]">
                      {overview.movies.toLocaleString()}
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#262136]">
                      <div
                        className="h-full rounded-full bg-[#D7F36A]"
                        style={{ width: `${overview.movieSharePct}%` }}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-4">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-xs font-medium text-[#F3EFE8]">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#B8A7E8]" />
                        TV Shows
                      </span>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#B8A7E8]">
                        {overview.tvShowSharePct}%
                      </span>
                    </div>
                    <div className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-[#F3EFE8]">
                      {overview.tvShows.toLocaleString()}
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#262136]">
                      <div
                        className="h-full rounded-full bg-[#B8A7E8]"
                        style={{ width: `${overview.tvShowSharePct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Editorial Narrative & Quick Pathways (5 cols) */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-5">
              <StoryCallout
                kicker="Curatorial Note"
                headline={`Feature films outnumber TV series ${
                  overview.tvShows > 0
                    ? `${(overview.movies / overview.tvShows).toFixed(1)}-to-1`
                    : "entirely"
                } in catalogue count`}
                body={`Across the ${overview.totalTitles.toLocaleString()} active titles, Movies account for ${overview.movieSharePct}% of individual listings. Remember that a single multi-season TV Show occupies one catalogue row regardless of episode volume, so title count reflects catalogue breadth rather than total watchable runtime.`}
                note="Dataset scope: public catalogue metadata through Sept 25, 2021 — excludes viewership hours or engagement."
                accent="lime"
              />

              <div className="editorial-card grid grid-cols-1 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-1">
                <Link
                  href="/genres"
                  className="flex items-center justify-between rounded-xl border border-[#F3EFE8]/10 bg-[#171421] px-3.5 py-2.5 transition-colors hover:border-[#D7F36A]/45"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                      <Layers className="h-3 w-3 text-[#D7F36A]" />
                      Top Genre Shelf
                    </div>
                    <div className="mt-0.5 truncate text-sm font-medium text-[#F3EFE8]">
                      {topGenre ? `${topGenre.genre} (${topGenre.totalTitles.toLocaleString()})` : "—"}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#898596]" />
                </Link>

                <Link
                  href="/geography"
                  className="flex items-center justify-between rounded-xl border border-[#F3EFE8]/10 bg-[#171421] px-3.5 py-2.5 transition-colors hover:border-[#B8A7E8]/45"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                      <Globe2 className="h-3 w-3 text-[#B8A7E8]" />
                      Leading Territory
                    </div>
                    <div className="mt-0.5 truncate text-sm font-medium text-[#F3EFE8]">
                      {topCountry
                        ? `${topCountry.country} (${topCountry.totalTitles.toLocaleString()})`
                        : "—"}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#898596]" />
                </Link>

                <Link
                  href="/trends"
                  className="flex items-center justify-between rounded-xl border border-[#F3EFE8]/10 bg-[#171421] px-3.5 py-2.5 transition-colors hover:border-[#FF786B]/45"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                      Peak Addition Year
                    </div>
                    <div className="mt-0.5 truncate text-sm font-medium tabular-nums text-[#F3EFE8]">
                      {peakYear
                        ? `${peakYear.year} (${peakYear.total.toLocaleString()} titles)`
                        : "Undated slice"}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#898596]" />
                </Link>
              </div>
            </div>
          </section>

          {/* Recently Added Asymmetric Cinema Poster Gallery */}
          <section aria-label="Recently added titles">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D7F36A]">
                  Freshly Indexed Acquisitions
                </span>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                  Recently Added Poster Exhibition
                </h2>
              </div>
              <Link
                href="/explorer"
                className="font-mono text-xs uppercase tracking-wider text-[#B8A7E8] hover:text-[#D7F36A]"
              >
                Open Title Explorer →
              </Link>
            </div>

            {overview.recentlyAdded.length === 0 ? (
              <div className="editorial-card p-6 text-sm text-[#898596]">
                All matching titles in this filter slice lack a recorded{" "}
                <code className="font-mono text-[#F3EFE8]">date_added</code> timestamp.
              </div>
            ) : (
              <div className="space-y-4">
                {featuredRecent ? (
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="flex flex-col gap-4 lg:col-span-6">
                      <PosterTitleCard
                        title={featuredRecent}
                        onSelect={setSelectedTitle}
                        featured
                      />

                      {/* Archival Exhibition Notes balancing the left column beside the 2x2 poster wall */}
                      <div className="editorial-card flex flex-1 flex-col justify-between p-5">
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#898596]">
                          <span>EXHIBITION CURATION</span>
                          <span className="text-[#B8A7E8]">LATEST ACQUISITIONS</span>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                          <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-3">
                            <div className="font-mono text-[10px] uppercase text-[#898596]">
                              Latest Stamp
                            </div>
                            <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#D7F36A]">
                              {featuredRecent.dateAdded ?? "—"}
                            </div>
                          </div>
                          <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-3">
                            <div className="font-mono text-[10px] uppercase text-[#898596]">
                              Co-Productions
                            </div>
                            <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#F3EFE8]">
                              {overview.coProductionCount.toLocaleString()} titles
                            </div>
                          </div>
                          <div className="col-span-2 rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-3 sm:col-span-1">
                            <div className="font-mono text-[10px] uppercase text-[#898596]">
                              Avg TV Depth
                            </div>
                            <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#B8A7E8]">
                              {overview.avgTvSeasons} seasons
                            </div>
                          </div>
                        </div>
                        <p className="mt-3 text-xs leading-relaxed text-[#898596]">
                          Click any poster in this exhibition to inspect its full archive dossier — including synopsis, director credits, featured cast, production territories, and shelf genres.
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
                      {galleryRecent.slice(0, 4).map((item) => (
                        <PosterTitleCard
                          key={item.showId}
                          title={item}
                          onSelect={setSelectedTitle}
                          compact
                        />
                      ))}
                    </div>
                  </div>
                ) : null}

                {galleryRecent.length > 4 ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {galleryRecent.slice(4, 8).map((item) => (
                      <PosterTitleCard
                        key={item.showId}
                        title={item}
                        onSelect={setSelectedTitle}
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
