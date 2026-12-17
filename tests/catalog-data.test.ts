import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  computeContentAnalysis,
  computeGenreIntelligence,
  computeGlobalMapMetrics,
  computeOverviewMetrics,
  generateInsightsReport,
} from "../src/lib/analytics";
import { COUNTRY_GEO_MAP } from "../src/lib/countryMap";
import type { CatalogDataset } from "../src/lib/types";

const catalogPath = path.resolve(__dirname, "../public/data/netflix_catalog.json");
const rawJson = fs.readFileSync(catalogPath, "utf-8");
const catalog = JSON.parse(rawJson) as CatalogDataset;

describe("processed Netflix dataset integrity", () => {
  it("matches expected clean row counts and zero duplicate showIds", () => {
    expect(catalog.meta.rowCounts.rawRows).toBe(8807);
    expect(catalog.meta.rowCounts.duplicatesRemoved).toBe(4);
    expect(catalog.titles).toHaveLength(8803);

    const uniqueIds = new Set(catalog.titles.map((t) => t.showId));
    expect(uniqueIds.size).toBe(8803);

    const uniqueTitleKeys = new Set(
      catalog.titles.map((t) => `${t.title.trim().toLowerCase()}|${t.type}|${t.releaseYear}`)
    );
    expect(uniqueTitleKeys.size).toBe(8803);
  });

  it("repairs shifted Louis C.K. durations and validates durations by type", () => {
    const repaired = catalog.titles.find((t) => t.showId === "s5542");
    expect(repaired?.durationMinutes).toBe(74);
    expect(repaired?.rating).toBe("Unknown");

    for (const t of catalog.titles) {
      if (t.type === "Movie") {
        expect(t.durationMinutes).toBeTypeOf("number");
        expect(t.seasons).toBeNull();
      } else {
        expect(t.seasons).toBeTypeOf("number");
        expect(t.durationMinutes).toBeNull();
      }
      expect(t.countries.every((c) => c.trim().length > 0)).toBe(true);
      expect(t.genres.every((g) => g.trim().length > 0)).toBe(true);
    }
  });

  it("maps every unique dataset country in COUNTRY_GEO_MAP", () => {
    const countries = new Set(catalog.titles.flatMap((t) => t.countries));
    expect(countries.size).toBe(122);
    for (const country of countries) {
      expect(COUNTRY_GEO_MAP[country]).toBeDefined();
    }
  });

  it("produces consistent full-catalogue summary KPIs and insights", () => {
    const overview = computeOverviewMetrics(catalog.titles);
    expect(overview.movies).toBe(6128);
    expect(overview.tvShows).toBe(2675);
    expect(overview.movies + overview.tvShows).toBe(8803);
    expect(overview.uniqueCountries).toBe(122);
    expect(overview.uniqueGenres).toBe(42);
    expect(overview.avgMovieDurationMinutes).toBeCloseTo(99.6, 1);

    const content = computeContentAnalysis(catalog.titles);
    expect(content.ratingDistribution.reduce((s, r) => s + r.total, 0)).toBe(8803);

    const genres = computeGenreIntelligence(catalog.titles);
    expect(genres.top10Genres[0].genre).toBe("International Movies");

    const geo = computeGlobalMapMetrics(catalog.titles);
    expect(geo.countries[0].country).toBe("United States");

    const report = generateInsightsReport(catalog.titles, catalog.meta);
    expect(report.insights.length).toBeGreaterThanOrEqual(5);
    expect(report.recommendations.length).toBeGreaterThanOrEqual(4);
  });
});
