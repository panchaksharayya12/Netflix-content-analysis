import { describe, expect, it } from "vitest";
import {
  computeContentAnalysis,
  computeGenreIntelligence,
  computeGlobalMapMetrics,
  computeOverviewMetrics,
  computeReleaseTrends,
  generateInsightsReport,
} from "../src/lib/analytics";
import { buildCsvExport, escapeCsvCell } from "../src/lib/csv";
import {
  countActiveFilters,
  createDefaultFilters,
  filterTitles,
} from "../src/lib/filters";
import type { TitleRecord } from "../src/lib/types";

const SAMPLE_TITLES: TitleRecord[] = [
  {
    showId: "s1",
    type: "Movie",
    title: "Atlas Meridian",
    directors: ["A. Director"],
    cast: ["Actor One", "Actor Two"],
    countries: ["United States", "United Kingdom"],
    primaryCountry: "United States",
    dateAdded: "2021-09-10",
    addedYear: 2021,
    addedMonth: 9,
    releaseYear: 2020,
    rating: "PG-13",
    durationRaw: "120 min",
    durationMinutes: 120,
    seasons: null,
    genres: ["Dramas", "International Movies"],
    primaryGenre: "Dramas",
    description: 'A film with "quotes", commas, and plot twists.',
  },
  {
    showId: "s2",
    type: "Movie",
    title: "Midnight Tempo",
    directors: ["B. Director"],
    cast: ["Actor Three"],
    countries: ["United Kingdom"],
    primaryCountry: "United Kingdom",
    dateAdded: "2020-05-15",
    addedYear: 2020,
    addedMonth: 5,
    releaseYear: 2019,
    rating: "TV-MA",
    durationRaw: "90 min",
    durationMinutes: 90,
    seasons: null,
    genres: ["Dramas", "Comedies"],
    primaryGenre: "Dramas",
    description: "Short jazz documentary.",
  },
  {
    showId: "s3",
    type: "TV Show",
    title: "Neon Chronicle",
    directors: [],
    cast: [],
    countries: ["Japan", "United States"],
    primaryCountry: "Japan",
    dateAdded: "2021-01-20",
    addedYear: 2021,
    addedMonth: 1,
    releaseYear: 2021,
    rating: "TV-14",
    durationRaw: "2 Seasons",
    durationMinutes: null,
    seasons: 2,
    genres: ["Anime Series", "International TV Shows"],
    primaryGenre: "Anime Series",
    description: "Animated anthology.",
  },
  {
    showId: "s4",
    type: "TV Show",
    title: "Lost Archive",
    directors: [],
    cast: ["Actor Four"],
    countries: [],
    primaryCountry: "Unspecified",
    dateAdded: null,
    addedYear: null,
    addedMonth: null,
    releaseYear: 2015,
    rating: "TV-PG",
    durationRaw: "1 Season",
    durationMinutes: null,
    seasons: 1,
    genres: ["Docuseries"],
    primaryGenre: "Docuseries",
    description: "Undated catalogue series without country tag.",
  },
];

describe("filters and anti-double-counting", () => {
  it("counts co-produced titles exactly once when filtering multiple countries", () => {
    const defaults = createDefaultFilters(SAMPLE_TITLES);
    const filtered = filterTitles(SAMPLE_TITLES, {
      ...defaults,
      countries: ["United States", "United Kingdom"],
    });
    // s1 (US+UK), s2 (UK), s3 (JP+US) -> 3 distinct titles, NOT 4!
    expect(filtered.map((t) => t.showId)).toEqual(["s1", "s2", "s3"]);
  });

  it("counts multi-genre titles exactly once when filtering multiple genres", () => {
    const defaults = createDefaultFilters(SAMPLE_TITLES);
    const filtered = filterTitles(SAMPLE_TITLES, {
      ...defaults,
      genres: ["Dramas", "International Movies"],
    });
    // s1 matches both Dramas and International Movies; must appear only once
    expect(filtered.map((t) => t.showId)).toEqual(["s1", "s2"]);
  });

  it("counts active filter dimensions accurately", () => {
    const defaults = createDefaultFilters(SAMPLE_TITLES);
    expect(countActiveFilters(defaults, defaults)).toBe(0);
    expect(
      countActiveFilters(
        {
          ...defaults,
          search: "Atlas",
          types: ["Movie"],
          releaseYearRange: [2018, 2021],
        },
        defaults
      )
    ).toBe(3);
  });
});

describe("analytics calculations", () => {
  it("computes overview KPIs accurately without double-counting", () => {
    const overview = computeOverviewMetrics(SAMPLE_TITLES);
    expect(overview.totalTitles).toBe(4);
    expect(overview.movies).toBe(2);
    expect(overview.tvShows).toBe(2);
    expect(overview.movieSharePct).toBe(50);
    expect(overview.tvShowSharePct).toBe(50);
    expect(overview.uniqueCountries).toBe(3); // US, UK, Japan
    expect(overview.uniqueGenres).toBe(6); // Dramas, International Movies, Comedies, Anime Series, International TV Shows, Docuseries
  });

  it("computes exact unique genres count and duration mean/median", () => {
    const overview = computeOverviewMetrics(SAMPLE_TITLES);
    expect(overview.uniqueGenres).toBe(6);
    expect(overview.avgMovieDurationMinutes).toBe(105);
    expect(overview.medianMovieDurationMinutes).toBe(105);
    expect(overview.coProductionCount).toBe(2);
    expect(overview.unspecifiedCountryCount).toBe(1);
    expect(overview.recentlyAdded.map((t) => t.showId)).toEqual(["s1", "s3", "s2"]);
  });

  it("computes genre credits separately from distinct titles", () => {
    const genreIntel = computeGenreIntelligence(SAMPLE_TITLES);
    expect(genreIntel.uniqueGenres).toBe(6);
    expect(genreIntel.totalGenreCredits).toBe(7); // 2 + 2 + 2 + 1
    expect(genreIntel.top10Genres[0].genre).toBe("Dramas");
    expect(genreIntel.top10Genres[0].totalTitles).toBe(2);
    expect(genreIntel.top10Genres[0].shareOfCatalogPct).toBe(50);
  });

  it("tracks global country credits vs unique country-tagged titles", () => {
    const mapMetrics = computeGlobalMapMetrics(SAMPLE_TITLES);
    expect(mapMetrics.titlesWithCountry).toBe(3);
    expect(mapMetrics.unspecifiedCountryCount).toBe(1);
    expect(mapMetrics.coProductionCount).toBe(2);
    expect(mapMetrics.totalCountryCredits).toBe(5);
    expect(mapMetrics.topCorridors.length).toBeGreaterThanOrEqual(2);
    const us = mapMetrics.countries.find((c) => c.country === "United States");
    expect(us?.totalTitles).toBe(2);
    expect(us?.coProductionTitles).toBe(2);
  });

  it("computes decade runtime trends, genre pairings, and vintage cohort matrix", () => {
    const content = computeContentAnalysis(SAMPLE_TITLES);
    expect(content.decadeRuntimeTrend.length).toBeGreaterThanOrEqual(1);

    const genres = computeGenreIntelligence(SAMPLE_TITLES);
    expect(genres.topPairings.length).toBeGreaterThanOrEqual(3);

    const trends = computeReleaseTrends(SAMPLE_TITLES);
    expect(trends.cohortYears).toEqual([2015, 2016, 2017, 2018, 2019, 2020, 2021]);
    expect(trends.cohortMatrix.reduce((s, r) => s + r.total, 0)).toBe(3);
  });

  it("computes content analysis, release trends, and insights cleanly on empty arrays", () => {
    expect(computeOverviewMetrics([]).totalTitles).toBe(0);
    expect(computeContentAnalysis([]).movieDurationStats.mean).toBe(0);
    expect(computeReleaseTrends([]).byAddedYear).toEqual([]);
    const emptyInsights = generateInsightsReport([]);
    expect(emptyInsights.insights[0].id).toBe("empty-slice");
  });

  it("computes release trends excluding undated titles cleanly from added timeline", () => {
    const trends = computeReleaseTrends(SAMPLE_TITLES);
    expect(trends.undatedCount).toBe(1);
    expect(trends.byAddedYear.find((y) => y.year === 2021)?.total).toBe(2);
    expect(trends.byReleaseYear.map((y) => y.year)).toEqual([2015, 2019, 2020, 2021]);
  });
});

describe("CSV export escaping", () => {
  it("escapes quotes, commas, and neutralizes formula triggers", () => {
    expect(escapeCsvCell('Hello, "World"')).toBe('"Hello, ""World"""');
    expect(escapeCsvCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    const csv = buildCsvExport([SAMPLE_TITLES[0]]);
    const lines = csv.split("\r\n");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain("show_id,type,title");
    expect(lines[1]).toContain('"United States, United Kingdom"');
    expect(lines[1]).toContain('"A film with ""quotes"", commas, and plot twists."');
  });
});
