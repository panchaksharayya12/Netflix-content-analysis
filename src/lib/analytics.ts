import { getCountryGeoInfo } from "./countryMap";
import type {
  CohortMatrixRow,
  ContentAnalysisMetrics,
  CoProductionCorridorItem,
  CountryMetricItem,
  DataQualityReport,
  DecadeRuntimePoint,
  EditorialInsight,
  GenreIntelligenceMetrics,
  GenreMetricItem,
  GenrePairingItem,
  GlobalMapMetrics,
  InsightsReport,
  OverviewMetrics,
  RatingDistributionItem,
  ReleaseTrendsMetrics,
  TitleRecord,
} from "./types";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function pct(part: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}

function roundOne(val: number): number {
  return Math.round(val * 10) / 10;
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

export function classifyRatingTier(
  rating: string
): RatingDistributionItem["tier"] {
  if (rating === "TV-MA" || rating === "R" || rating === "NC-17") {
    return "Mature & Adult";
  }
  if (rating === "TV-14" || rating === "PG-13") {
    return "Teens";
  }
  if (
    rating === "TV-PG" ||
    rating === "PG" ||
    rating === "TV-G" ||
    rating === "G" ||
    rating === "TV-Y7" ||
    rating === "TV-Y" ||
    rating === "TV-Y7-FV"
  ) {
    return "Family & Kids";
  }
  return "Unrated & Unknown";
}

export function computeOverviewMetrics(
  titles: TitleRecord[],
  recentLimit = 9
): OverviewMetrics {
  const totalTitles = titles.length;
  let movies = 0;
  let tvShows = 0;
  let coProductionCount = 0;
  let unspecifiedCountryCount = 0;

  const countriesSet = new Set<string>();
  const genresSet = new Set<string>();
  const movieDurations: number[] = [];
  let totalSeasons = 0;
  let seasonCount = 0;

  for (const t of titles) {
    if (t.type === "Movie") {
      movies += 1;
      if (t.durationMinutes !== null) {
        movieDurations.push(t.durationMinutes);
      }
    } else {
      tvShows += 1;
      if (t.seasons !== null) {
        totalSeasons += t.seasons;
        seasonCount += 1;
      }
    }

    if (t.countries.length === 0) {
      unspecifiedCountryCount += 1;
    } else {
      if (t.countries.length > 1) coProductionCount += 1;
      for (const c of t.countries) countriesSet.add(c);
    }

    for (const g of t.genres) genresSet.add(g);
  }

  movieDurations.sort((a, b) => a - b);
  const avgMovieDurationMinutes =
    movieDurations.length > 0
      ? roundOne(movieDurations.reduce((acc, v) => acc + v, 0) / movieDurations.length)
      : 0;
  const medianMovieDurationMinutes =
    movieDurations.length > 0 ? Math.round(quantile(movieDurations, 0.5)) : 0;
  const avgTvSeasons =
    seasonCount > 0 ? roundOne(totalSeasons / seasonCount) : 0;

  const recentlyAdded = titles
    .filter((t) => t.dateAdded !== null)
    .sort((a, b) => {
      const cmp = (b.dateAdded ?? "").localeCompare(a.dateAdded ?? "");
      if (cmp !== 0) return cmp;
      return b.releaseYear - a.releaseYear || a.title.localeCompare(b.title);
    })
    .slice(0, recentLimit);

  return {
    totalTitles,
    movies,
    tvShows,
    movieSharePct: pct(movies, totalTitles),
    tvShowSharePct: pct(tvShows, totalTitles),
    uniqueCountries: countriesSet.size,
    uniqueGenres: genresSet.size,
    avgMovieDurationMinutes,
    medianMovieDurationMinutes,
    avgTvSeasons,
    coProductionCount,
    unspecifiedCountryCount,
    recentlyAdded,
    typeDistribution: [
      { type: "Movie", count: movies, sharePct: pct(movies, totalTitles) },
      { type: "TV Show", count: tvShows, sharePct: pct(tvShows, totalTitles) },
    ],
  };
}

export function computeContentAnalysis(titles: TitleRecord[]): ContentAnalysisMetrics {
  const total = titles.length;
  const ratingMap = new Map<string, { movies: number; tvShows: number }>();
  const tierMap = new Map<
    RatingDistributionItem["tier"],
    { movies: number; tvShows: number }
  >();

  const movieDurations: number[] = [];
  const moviesWithDuration: TitleRecord[] = [];
  const tvSeasonCounts: number[] = [];
  const tvWithSeasons: TitleRecord[] = [];
  const decadeDurations = new Map<string, { order: number; values: number[] }>();

  const movieReleaseYears: number[] = [];
  const tvReleaseYears: number[] = [];
  let movieMultiGenre = 0;
  let tvMultiGenre = 0;
  let movieCoProd = 0;
  let tvCoProd = 0;
  let movieCount = 0;
  let tvCount = 0;

  const lagBuckets = new Map<string, { movies: number; tvShows: number }>([
    ["Same Year / Next Year (0–1y)", { movies: 0, tvShows: 0 }],
    ["Recent Window (2–4y)", { movies: 0, tvShows: 0 }],
    ["Mid Catalogue (5–9y)", { movies: 0, tvShows: 0 }],
    ["Deep Vault (10+y)", { movies: 0, tvShows: 0 }],
  ]);

  for (const t of titles) {
    const rEntry = ratingMap.get(t.rating) ?? { movies: 0, tvShows: 0 };
    const tier = classifyRatingTier(t.rating);
    const tierEntry = tierMap.get(tier) ?? { movies: 0, tvShows: 0 };

    if (t.type === "Movie") {
      movieCount += 1;
      rEntry.movies += 1;
      tierEntry.movies += 1;
      movieReleaseYears.push(t.releaseYear);
      if (t.genres.length > 1) movieMultiGenre += 1;
      if (t.countries.length > 1) movieCoProd += 1;
      if (t.durationMinutes !== null) {
        movieDurations.push(t.durationMinutes);
        moviesWithDuration.push(t);

        const decadeLabel =
          t.releaseYear < 1980
            ? "Pre-1980"
            : `${Math.floor(t.releaseYear / 10) * 10}s`;
        const decadeOrder =
          t.releaseYear < 1980 ? 1970 : Math.floor(t.releaseYear / 10) * 10;
        const decEntry = decadeDurations.get(decadeLabel) ?? {
          order: decadeOrder,
          values: [],
        };
        decEntry.values.push(t.durationMinutes);
        decadeDurations.set(decadeLabel, decEntry);
      }
    } else {
      tvCount += 1;
      rEntry.tvShows += 1;
      tierEntry.tvShows += 1;
      tvReleaseYears.push(t.releaseYear);
      if (t.genres.length > 1) tvMultiGenre += 1;
      if (t.countries.length > 1) tvCoProd += 1;
      if (t.seasons !== null) {
        tvSeasonCounts.push(t.seasons);
        tvWithSeasons.push(t);
      }
    }

    ratingMap.set(t.rating, rEntry);
    tierMap.set(tier, tierEntry);

    if (t.addedYear !== null && t.addedYear >= t.releaseYear) {
      const lag = t.addedYear - t.releaseYear;
      const bucketKey =
        lag <= 1
          ? "Same Year / Next Year (0–1y)"
          : lag <= 4
          ? "Recent Window (2–4y)"
          : lag <= 9
          ? "Mid Catalogue (5–9y)"
          : "Deep Vault (10+y)";
      const b = lagBuckets.get(bucketKey)!;
      if (t.type === "Movie") b.movies += 1;
      else b.tvShows += 1;
    }
  }

  const ratingDistribution: RatingDistributionItem[] = Array.from(ratingMap.entries())
    .map(([rating, counts]) => {
      const rowTotal = counts.movies + counts.tvShows;
      return {
        rating,
        tier: classifyRatingTier(rating),
        total: rowTotal,
        movies: counts.movies,
        tvShows: counts.tvShows,
        sharePct: pct(rowTotal, total),
      };
    })
    .sort((a, b) => b.total - a.total);

  const tierOrder: RatingDistributionItem["tier"][] = [
    "Mature & Adult",
    "Teens",
    "Family & Kids",
    "Unrated & Unknown",
  ];
  const maturityTiers = tierOrder.map((tier) => {
    const counts = tierMap.get(tier) ?? { movies: 0, tvShows: 0 };
    const rowTotal = counts.movies + counts.tvShows;
    return {
      tier,
      total: rowTotal,
      movies: counts.movies,
      tvShows: counts.tvShows,
      sharePct: pct(rowTotal, total),
    };
  });

  const durationBucketDefs = [
    { label: "< 60 min", check: (m: number) => m < 60 },
    { label: "60–89 min", check: (m: number) => m >= 60 && m <= 89 },
    { label: "90–119 min", check: (m: number) => m >= 90 && m <= 119 },
    { label: "120–149 min", check: (m: number) => m >= 120 && m <= 149 },
    { label: "150+ min", check: (m: number) => m >= 150 },
  ];
  const movieDurationBuckets = durationBucketDefs.map((def) => {
    const count = movieDurations.filter(def.check).length;
    return {
      bucket: def.label,
      count,
      sharePct: pct(count, movieDurations.length),
    };
  });

  movieDurations.sort((a, b) => a - b);
  moviesWithDuration.sort((a, b) => (a.durationMinutes ?? 0) - (b.durationMinutes ?? 0));
  const movieDurationStats = {
    count: movieDurations.length,
    min: movieDurations[0] ?? 0,
    p25: Math.round(quantile(movieDurations, 0.25)),
    median: Math.round(quantile(movieDurations, 0.5)),
    mean:
      movieDurations.length > 0
        ? roundOne(movieDurations.reduce((a, b) => a + b, 0) / movieDurations.length)
        : 0,
    p75: Math.round(quantile(movieDurations, 0.75)),
    max: movieDurations[movieDurations.length - 1] ?? 0,
    shortestMovie: moviesWithDuration[0] ?? null,
    longestMovie: moviesWithDuration[moviesWithDuration.length - 1] ?? null,
  };

  const decadeRuntimeTrend: DecadeRuntimePoint[] = Array.from(decadeDurations.entries())
    .sort((a, b) => a[1].order - b[1].order)
    .map(([decade, info]) => {
      const sorted = [...info.values].sort((a, b) => a - b);
      const mean = roundOne(sorted.reduce((a, b) => a + b, 0) / sorted.length);
      return {
        decade,
        movieCount: sorted.length,
        meanMinutes: mean,
        medianMinutes: Math.round(quantile(sorted, 0.5)),
      };
    });

  const seasonBucketDefs = [
    { label: "1 Season", seasons: 1, check: (s: number) => s === 1 },
    { label: "2 Seasons", seasons: 2, check: (s: number) => s === 2 },
    { label: "3 Seasons", seasons: 3, check: (s: number) => s === 3 },
    { label: "4 Seasons", seasons: 4, check: (s: number) => s === 4 },
    { label: "5+ Seasons", seasons: 5, check: (s: number) => s >= 5 },
  ];
  const tvSeasonBreakdown = seasonBucketDefs.map((def) => {
    const count = tvSeasonCounts.filter(def.check).length;
    return {
      label: def.label,
      seasons: def.seasons,
      count,
      sharePct: pct(count, tvSeasonCounts.length),
    };
  });

  tvSeasonCounts.sort((a, b) => a - b);
  tvWithSeasons.sort((a, b) => (a.seasons ?? 0) - (b.seasons ?? 0));
  const oneSeasonCount = tvSeasonCounts.filter((s) => s === 1).length;
  const tvSeasonStats = {
    count: tvSeasonCounts.length,
    mean:
      tvSeasonCounts.length > 0
        ? roundOne(tvSeasonCounts.reduce((a, b) => a + b, 0) / tvSeasonCounts.length)
        : 0,
    median: Math.round(quantile(tvSeasonCounts, 0.5)),
    max: tvSeasonCounts[tvSeasonCounts.length - 1] ?? 0,
    oneSeasonSharePct: pct(oneSeasonCount, tvSeasonCounts.length),
    longestShow: tvWithSeasons[tvWithSeasons.length - 1] ?? null,
  };

  movieReleaseYears.sort((a, b) => a - b);
  tvReleaseYears.sort((a, b) => a - b);

  const typeComparison = [
    {
      metric: "Catalogue Count",
      movieValue: `${movieCount.toLocaleString()} (${pct(movieCount, total)}%)`,
      tvValue: `${tvCount.toLocaleString()} (${pct(tvCount, total)}%)`,
    },
    {
      metric: "Median Release Year",
      movieValue: movieReleaseYears.length > 0 ? String(Math.round(quantile(movieReleaseYears, 0.5))) : "—",
      tvValue: tvReleaseYears.length > 0 ? String(Math.round(quantile(tvReleaseYears, 0.5))) : "—",
    },
    {
      metric: "Typical Duration",
      movieValue: `${movieDurationStats.median} min median`,
      tvValue: `${tvSeasonStats.mean} avg seasons`,
    },
    {
      metric: "Multi-Genre Tagging Rate",
      movieValue: `${pct(movieMultiGenre, movieCount)}%`,
      tvValue: `${pct(tvMultiGenre, tvCount)}%`,
    },
    {
      metric: "Co-Production Rate",
      movieValue: `${pct(movieCoProd, movieCount)}%`,
      tvValue: `${pct(tvCoProd, tvCount)}%`,
    },
  ];

  const releaseToAddLag = Array.from(lagBuckets.entries()).map(([bucket, counts]) => ({
    bucket,
    movies: counts.movies,
    tvShows: counts.tvShows,
    total: counts.movies + counts.tvShows,
  }));

  return {
    ratingDistribution,
    maturityTiers,
    movieDurationBuckets,
    movieDurationStats,
    decadeRuntimeTrend,
    tvSeasonBreakdown,
    tvSeasonStats,
    typeComparison,
    releaseToAddLag,
  };
}

export function computeGenreIntelligence(
  titles: TitleRecord[],
  selectedTrendGenres?: string[]
): GenreIntelligenceMetrics {
  const totalTitles = titles.length;
  let totalGenreCredits = 0;
  let multiGenreTitlesCount = 0;

  const genreMap = new Map<
    string,
    { movies: number; tvShows: number; releaseYearSum: number; count: number }
  >();
  const pairMap = new Map<string, { genreA: string; genreB: string; count: number }>();

  for (const t of titles) {
    if (t.genres.length > 1) {
      multiGenreTitlesCount += 1;
      const sorted = [...t.genres].sort((a, b) => a.localeCompare(b));
      for (let i = 0; i < sorted.length; i++) {
        for (let j = i + 1; j < sorted.length; j++) {
          const key = `${sorted[i]}|||${sorted[j]}`;
          const existing = pairMap.get(key) ?? {
            genreA: sorted[i],
            genreB: sorted[j],
            count: 0,
          };
          existing.count += 1;
          pairMap.set(key, existing);
        }
      }
    }
    totalGenreCredits += t.genres.length;

    for (const g of t.genres) {
      const entry = genreMap.get(g) ?? {
        movies: 0,
        tvShows: 0,
        releaseYearSum: 0,
        count: 0,
      };
      if (t.type === "Movie") entry.movies += 1;
      else entry.tvShows += 1;
      entry.releaseYearSum += t.releaseYear;
      entry.count += 1;
      genreMap.set(g, entry);
    }
  }

  const allGenres: GenreMetricItem[] = Array.from(genreMap.entries())
    .map(([genre, stats]) => ({
      genre,
      totalTitles: stats.count,
      movies: stats.movies,
      tvShows: stats.tvShows,
      shareOfCatalogPct: pct(stats.count, totalTitles),
      movieSharePct: pct(stats.movies, stats.count),
      tvSharePct: pct(stats.tvShows, stats.count),
      avgReleaseYear: Math.round(stats.releaseYearSum / stats.count),
    }))
    .sort((a, b) => b.totalTitles - a.totalTitles || a.genre.localeCompare(b.genre));

  const topPairings: GenrePairingItem[] = Array.from(pairMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
    .map((p) => ({
      ...p,
      shareOfCatalogPct: pct(p.count, totalTitles),
    }));

  const top10Genres = allGenres.slice(0, 10);
  const topTrendGenreNames =
    selectedTrendGenres && selectedTrendGenres.length > 0
      ? selectedTrendGenres
      : allGenres.slice(0, 6).map((g) => g.genre);

  const trackedSet = new Set(topTrendGenreNames);
  const yearMap = new Map<number, Record<string, number>>();

  for (const t of titles) {
    if (t.addedYear === null) continue;
    const row = yearMap.get(t.addedYear) ?? {};
    for (const g of t.genres) {
      if (trackedSet.has(g)) {
        row[g] = (row[g] ?? 0) + 1;
      }
    }
    yearMap.set(t.addedYear, row);
  }

  const genreTrendsByAddedYear = Array.from(yearMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([year, counts]) => {
      const point: Record<string, number> = { year };
      for (const name of topTrendGenreNames) {
        point[name] = counts[name] ?? 0;
      }
      return point as { year: number; [k: string]: number };
    });

  return {
    uniqueGenres: allGenres.length,
    totalGenreCredits,
    avgGenresPerTitle: totalTitles > 0 ? roundOne(totalGenreCredits / totalTitles) : 0,
    multiGenreTitlesCount,
    multiGenreSharePct: pct(multiGenreTitlesCount, totalTitles),
    top10Genres,
    allGenres,
    topPairings,
    topTrendGenreNames,
    genreTrendsByAddedYear,
  };
}

export function computeGlobalMapMetrics(titles: TitleRecord[]): GlobalMapMetrics {
  const totalTitles = titles.length;
  let titlesWithCountry = 0;
  let unspecifiedCountryCount = 0;
  let coProductionCount = 0;
  let totalCountryCredits = 0;

  const countryStats = new Map<
    string,
    {
      movies: number;
      tvShows: number;
      soloTitles: number;
      coProductionTitles: number;
      movieDurationSum: number;
      movieDurationCount: number;
    }
  >();

  const corridorMap = new Map<string, CoProductionCorridorItem>();

  const regionTitleSets = new Map<
    string,
    { all: Set<string>; movies: Set<string>; tvShows: Set<string> }
  >();

  for (const t of titles) {
    if (t.countries.length === 0) {
      unspecifiedCountryCount += 1;
      continue;
    }

    titlesWithCountry += 1;
    const isCoProd = t.countries.length > 1;
    if (isCoProd) {
      coProductionCount += 1;
      const sortedC = [...t.countries].sort((a, b) => a.localeCompare(b));
      for (let i = 0; i < sortedC.length; i++) {
        for (let j = i + 1; j < sortedC.length; j++) {
          const key = `${sortedC[i]}|||${sortedC[j]}`;
          const entry = corridorMap.get(key) ?? {
            countryA: sortedC[i],
            countryB: sortedC[j],
            count: 0,
            movies: 0,
            tvShows: 0,
          };
          entry.count += 1;
          if (t.type === "Movie") entry.movies += 1;
          else entry.tvShows += 1;
          corridorMap.set(key, entry);
        }
      }
    }
    totalCountryCredits += t.countries.length;

    for (const country of t.countries) {
      const entry = countryStats.get(country) ?? {
        movies: 0,
        tvShows: 0,
        soloTitles: 0,
        coProductionTitles: 0,
        movieDurationSum: 0,
        movieDurationCount: 0,
      };
      if (t.type === "Movie") {
        entry.movies += 1;
        if (t.durationMinutes !== null) {
          entry.movieDurationSum += t.durationMinutes;
          entry.movieDurationCount += 1;
        }
      } else {
        entry.tvShows += 1;
      }

      if (isCoProd) entry.coProductionTitles += 1;
      else entry.soloTitles += 1;

      countryStats.set(country, entry);

      const { region } = getCountryGeoInfo(country);
      const regEntry = regionTitleSets.get(region) ?? {
        all: new Set<string>(),
        movies: new Set<string>(),
        tvShows: new Set<string>(),
      };
      regEntry.all.add(t.showId);
      if (t.type === "Movie") regEntry.movies.add(t.showId);
      else regEntry.tvShows.add(t.showId);
      regionTitleSets.set(region, regEntry);
    }
  }

  const countries: CountryMetricItem[] = Array.from(countryStats.entries())
    .map(([country, stats]) => {
      const geo = getCountryGeoInfo(country);
      const count = stats.movies + stats.tvShows;
      return {
        country,
        isoNumeric: geo.isoNumeric,
        region: geo.region,
        totalTitles: count,
        movies: stats.movies,
        tvShows: stats.tvShows,
        soloTitles: stats.soloTitles,
        coProductionTitles: stats.coProductionTitles,
        shareOfCatalogPct: pct(count, totalTitles),
        movieSharePct: pct(stats.movies, count),
        avgMovieDurationMinutes:
          stats.movieDurationCount > 0
            ? roundOne(stats.movieDurationSum / stats.movieDurationCount)
            : null,
      };
    })
    .sort((a, b) => b.totalTitles - a.totalTitles || a.country.localeCompare(b.country));

  const topCorridors = Array.from(corridorMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const regionalBreakdown = Array.from(regionTitleSets.entries())
    .map(([region, sets]) => ({
      region,
      uniqueTitles: sets.all.size,
      movies: sets.movies.size,
      tvShows: sets.tvShows.size,
      sharePct: pct(sets.all.size, titlesWithCountry),
    }))
    .sort((a, b) => b.uniqueTitles - a.uniqueTitles);

  return {
    uniqueCountries: countries.length,
    titlesWithCountry,
    unspecifiedCountryCount,
    coProductionCount,
    coProductionSharePct: pct(coProductionCount, titlesWithCountry),
    totalCountryCredits,
    countries,
    top15Countries: countries.slice(0, 15),
    topCorridors,
    regionalBreakdown,
  };
}

export function computeReleaseTrends(titles: TitleRecord[]): ReleaseTrendsMetrics {
  const releaseYearMap = new Map<number, { movies: number; tvShows: number }>();
  const addedYearMap = new Map<number, { movies: number; tvShows: number }>();
  const addedMonthMap = new Map<number, { movies: number; tvShows: number }>();
  const decadeMap = new Map<string, { movies: number; tvShows: number; order: number }>();

  const cohortEras = [
    { label: "Pre-1990", check: (y: number) => y < 1990 },
    { label: "1990–1999", check: (y: number) => y >= 1990 && y <= 1999 },
    { label: "2000–2009", check: (y: number) => y >= 2000 && y <= 2009 },
    { label: "2010–2014", check: (y: number) => y >= 2010 && y <= 2014 },
    { label: "2015–2018", check: (y: number) => y >= 2015 && y <= 2018 },
    { label: "2019–2021", check: (y: number) => y >= 2019 },
  ];
  const cohortYears = [2015, 2016, 2017, 2018, 2019, 2020, 2021];
  const cohortCounts = new Map<string, Record<number, number>>();
  for (const era of cohortEras) {
    cohortCounts.set(era.label, {});
  }

  for (let m = 1; m <= 12; m++) {
    addedMonthMap.set(m, { movies: 0, tvShows: 0 });
  }

  let undatedCount = 0;

  for (const t of titles) {
    const ry = releaseYearMap.get(t.releaseYear) ?? { movies: 0, tvShows: 0 };
    if (t.type === "Movie") ry.movies += 1;
    else ry.tvShows += 1;
    releaseYearMap.set(t.releaseYear, ry);

    const decadeLabel =
      t.releaseYear < 1970
        ? "Pre-1970"
        : `${Math.floor(t.releaseYear / 10) * 10}s`;
    const decadeOrder = t.releaseYear < 1970 ? 1960 : Math.floor(t.releaseYear / 10) * 10;
    const dec = decadeMap.get(decadeLabel) ?? { movies: 0, tvShows: 0, order: decadeOrder };
    if (t.type === "Movie") dec.movies += 1;
    else dec.tvShows += 1;
    decadeMap.set(decadeLabel, dec);

    if (t.addedYear === null || t.addedMonth === null) {
      undatedCount += 1;
    } else {
      const ay = addedYearMap.get(t.addedYear) ?? { movies: 0, tvShows: 0 };
      if (t.type === "Movie") ay.movies += 1;
      else ay.tvShows += 1;
      addedYearMap.set(t.addedYear, ay);

      const am = addedMonthMap.get(t.addedMonth)!;
      if (t.type === "Movie") am.movies += 1;
      else am.tvShows += 1;

      if (t.addedYear >= 2015 && t.addedYear <= 2021) {
        const era = cohortEras.find((e) => e.check(t.releaseYear));
        if (era) {
          const row = cohortCounts.get(era.label)!;
          row[t.addedYear] = (row[t.addedYear] ?? 0) + 1;
        }
      }
    }
  }

  let cohortMaxCell = 0;
  const cohortMatrix: CohortMatrixRow[] = cohortEras.map((era) => {
    const counts = cohortCounts.get(era.label) ?? {};
    let rowTotal = 0;
    for (const yr of cohortYears) {
      const val = counts[yr] ?? 0;
      rowTotal += val;
      if (val > cohortMaxCell) cohortMaxCell = val;
    }
    return {
      releaseEra: era.label,
      total: rowTotal,
      countsByAddedYear: counts,
    };
  });

  const byReleaseYear = Array.from(releaseYearMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([year, c]) => ({
      year,
      movies: c.movies,
      tvShows: c.tvShows,
      total: c.movies + c.tvShows,
    }));

  const byAddedYear = Array.from(addedYearMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([year, c]) => {
      const total = c.movies + c.tvShows;
      return {
        year,
        movies: c.movies,
        tvShows: c.tvShows,
        total,
        tvSharePct: pct(c.tvShows, total),
      };
    });

  const byAddedMonth = Array.from(addedMonthMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([month, c]) => ({
      month,
      monthName: MONTH_NAMES[month - 1],
      movies: c.movies,
      tvShows: c.tvShows,
      total: c.movies + c.tvShows,
    }));

  const byDecade = Array.from(decadeMap.entries())
    .sort((a, b) => a[1].order - b[1].order)
    .map(([decade, c]) => {
      const total = c.movies + c.tvShows;
      return {
        decade,
        movies: c.movies,
        tvShows: c.tvShows,
        total,
        tvSharePct: pct(c.tvShows, total),
      };
    });

  const peakAddedYear =
    byAddedYear.length > 0
      ? byAddedYear.reduce((best, cur) => (cur.total > best.total ? cur : best))
      : null;

  const peakReleaseYear =
    byReleaseYear.length > 0
      ? byReleaseYear.reduce((best, cur) => (cur.total > best.total ? cur : best))
      : null;

  return {
    byReleaseYear,
    byAddedYear,
    byAddedMonth,
    byDecade,
    cohortYears,
    cohortMatrix,
    cohortMaxCell,
    undatedCount,
    peakAddedYear: peakAddedYear
      ? { year: peakAddedYear.year, total: peakAddedYear.total }
      : null,
    peakReleaseYear: peakReleaseYear
      ? { year: peakReleaseYear.year, total: peakReleaseYear.total }
      : null,
  };
}

export function generateInsightsReport(
  titles: TitleRecord[],
  qualityReport?: DataQualityReport | null
): InsightsReport {
  const overview = computeOverviewMetrics(titles);
  const content = computeContentAnalysis(titles);
  const genres = computeGenreIntelligence(titles);
  const geo = computeGlobalMapMetrics(titles);
  const trends = computeReleaseTrends(titles);

  const insights: EditorialInsight[] = [];

  if (titles.length === 0) {
    return {
      insights: [
        {
          id: "empty-slice",
          category: "Metadata & Limitations",
          accent: "coral",
          headline: "No titles match the active filter combination",
          metricValue: "0",
          metricLabel: "Filtered Titles",
          finding:
            "The current multi-dimensional filter selection leaves zero matching records in the catalogue.",
          implication: "Reset or broaden one or more facet filters to resume comparative analysis.",
          caveat: "Metrics strictly reflect real filtered records; no synthetic values are interpolated.",
        },
      ],
      recommendations: [],
    };
  }

  const topGenre = genres.allGenres[0];
  const top3Genres = genres.allGenres.slice(0, 3);
  const top3GenreUnion = new Set<string>();
  const top3Names = new Set(top3Genres.map((g) => g.genre));
  for (const t of titles) {
    if (t.genres.some((g) => top3Names.has(g))) {
      top3GenreUnion.add(t.showId);
    }
  }
  const top3CoveragePct = pct(top3GenreUnion.size, titles.length);

  if (topGenre) {
    insights.push({
      id: "genre-concentration",
      category: "Genre Concentration",
      accent: "lime",
      headline: `${topGenre.genre} leads a concentrated top-three genre tier`,
      metricValue: `${top3CoveragePct}%`,
      metricLabel: `Catalog tagged in top 3 genres (${top3Genres.map((g) => g.genre).join(" · ")})`,
      finding: `Out of ${genres.uniqueGenres} distinct genre labels, "${topGenre.genre}" appears on ${topGenre.totalTitles.toLocaleString()} unique titles (${topGenre.shareOfCatalogPct}%). Together, the top 3 categories cover ${top3GenreUnion.size.toLocaleString()} unique titles without double-counting multi-genre films.`,
      implication:
        "Regional and broad umbrella tags ('International Movies', 'Dramas', 'Comedies') dominate Netflix's classification taxonomy, grouping diverse local cinema under high-level discovery shelves.",
      caveat:
        "Because titles carry an average of " +
        genres.avgGenresPerTitle +
        " genre tags each, category counts represent tag appearances rather than mutually exclusive buckets.",
    });
  }

  const matureTier = content.maturityTiers.find((m) => m.tier === "Mature & Adult");
  const earlyYears = trends.byAddedYear.filter((y) => y.year <= 2017);
  const recentYears = trends.byAddedYear.filter((y) => y.year >= 2019);
  const earlyTvShare =
    earlyYears.length > 0
      ? pct(
          earlyYears.reduce((a, b) => a + b.tvShows, 0),
          earlyYears.reduce((a, b) => a + b.total, 0)
        )
      : 0;
  const recentTvShare =
    recentYears.length > 0
      ? pct(
          recentYears.reduce((a, b) => a + b.tvShows, 0),
          recentYears.reduce((a, b) => a + b.total, 0)
        )
      : 0;

  insights.push({
    id: "format-mix",
    category: "Format Mix",
    accent: "lavender",
    headline: `Movies hold ${overview.movieSharePct}% of volume while TV share expanded post-2018`,
    metricValue: `${overview.movieSharePct}% / ${overview.tvShowSharePct}%`,
    metricLabel: "Movies vs. TV Shows split in active slice",
    finding: `The active selection spans ${overview.movies.toLocaleString()} Movies (median ${overview.medianMovieDurationMinutes} min) and ${overview.tvShows.toLocaleString()} TV Shows (${content.tvSeasonStats.oneSeasonSharePct}% limited to 1 season). ${
      earlyYears.length > 0 && recentYears.length > 0
        ? `TV Show additions moved from ${earlyTvShare}% (≤2017) to ${recentTvShare}% (2019+).`
        : ""
    } Meanwhile, ${matureTier?.sharePct ?? 0}% of titles carry Mature/Adult ratings (TV-MA, R, NC-17).`,
    implication:
      "A high proportion of single-season TV listings reflects both limited miniseries formats and early-run originals captured before renewal cycles in the 2021 snapshot.",
    caveat:
      "Catalogue presence reflects listing counts only — not streaming hours, completion rates, or subscriber acquisition impact.",
  });

  const topCountry = geo.countries[0];
  const secondCountry = geo.countries[1];
  const top3Countries = geo.countries.slice(0, 3);
  const top3CountrySet = new Set(top3Countries.map((c) => c.country));
  const top3CountryUnion = new Set<string>();
  for (const t of titles) {
    if (t.countries.some((c) => top3CountrySet.has(c))) {
      top3CountryUnion.add(t.showId);
    }
  }
  const top3GeoPct = pct(top3CountryUnion.size, geo.titlesWithCountry);

  if (topCountry) {
    insights.push({
      id: "geo-concentration",
      category: "Geography",
      accent: "coral",
      headline: `${topCountry.country}${secondCountry ? ` and ${secondCountry.country}` : ""} anchor global catalogue supply`,
      metricValue: `${top3GeoPct}%`,
      metricLabel: `Identified titles linked to top 3 countries (${top3Countries.map((c) => c.country).join(" · ")})`,
      finding: `Across ${geo.uniqueCountries} producing countries/territories, ${topCountry.country} contributes ${topCountry.totalTitles.toLocaleString()} titles (${topCountry.shareOfCatalogPct}% of active slice)${
        secondCountry
          ? `, followed by ${secondCountry.country} (${secondCountry.totalTitles.toLocaleString()})`
          : ""
      }. Co-productions across multiple nations represent ${geo.coProductionCount.toLocaleString()} titles (${geo.coProductionSharePct}% of country-tagged entries), while ${geo.unspecifiedCountryCount.toLocaleString()} titles omit country metadata.`,
      implication:
        "Catalogue supply remains heavily concentrated in North America, South Asia, and Western Europe, yet international licensing and multi-country co-productions diversify the long tail across 100+ markets.",
      caveat:
        "Production country reflects origin metadata rather than regional licensing availability across Netflix's country storefronts.",
    });
  }

  const peakAdded = trends.peakAddedYear;
  const recentWindowCount =
    (content.releaseToAddLag[0]?.total ?? 0) + (content.releaseToAddLag[1]?.total ?? 0);
  const totalDatedWithValidLag = content.releaseToAddLag.reduce((a, b) => a + b.total, 0);
  const freshReleaseShare = pct(recentWindowCount, totalDatedWithValidLag);

  insights.push({
    id: "catalogue-cadence",
    category: "Catalogue Cadence",
    accent: "lime",
    headline: peakAdded
      ? `Catalogue additions peaked in ${peakAdded.year} with ${peakAdded.total.toLocaleString()} titles`
      : "Catalogue addition cadence across release eras",
    metricValue: `${freshReleaseShare}%`,
    metricLabel: "Added within 0–4 years of original release",
    finding: `${
      peakAdded
        ? `Platform additions accelerated sharply to a peak of ${peakAdded.total.toLocaleString()} titles in ${peakAdded.year}. `
        : ""
    }${freshReleaseShare}% of dated additions arrived within 4 years of theatrical/broadcast release, while the remaining catalogue fills back-catalogue depth stretching back to ${
      trends.byReleaseYear[0]?.year ?? 1925
    }.`,
    implication:
      "Comparing release year against date added distinguishes day-and-date originals/recent acquisitions from multi-decade library licensing.",
    caveat:
      "Observed changes in 2020–2021 reflect a snapshot ending September 25, 2021 (incomplete Q4 2021) as well as pandemic-era production delays — correlation should not be read as single-factor causation.",
  });

  const missingDirs = titles.filter((t) => t.directors.length === 0).length;
  const missingCast = titles.filter((t) => t.cast.length === 0).length;
  insights.push({
    id: "metadata-hygiene",
    category: "Metadata & Limitations",
    accent: "lavender",
    headline: "Metadata gaps center on TV show director credits and unattributed countries",
    metricValue: `${pct(missingDirs, titles.length)}%`,
    metricLabel: "Titles missing director credits",
    finding: `In this slice, ${missingDirs.toLocaleString()} titles omit director metadata (${pct(
      missingDirs,
      titles.length
    )}%), ${missingCast.toLocaleString()} omit cast (${pct(
      missingCast,
      titles.length
    )}%), and ${geo.unspecifiedCountryCount.toLocaleString()} omit country (${pct(
      geo.unspecifiedCountryCount,
      titles.length
    )}%). ${
      qualityReport
        ? `Raw validation also resolved ${qualityReport.rowCounts.duplicatesRemoved} duplicate title entries and repaired ${qualityReport.cleaningActions.repairedColumnShifts.length} shifted duration/rating records.`
        : ""
    }`,
    implication:
      "TV series routinely list showrunners inconsistently in public catalogue feeds, so creator-level aggregation should always account for missingness rates.",
    caveat:
      "This dataset captures catalogue metadata only (up to Sept 2021) — viewing hours, churn, revenue, and regional catalog restrictions are excluded.",
  });

  const recommendations = [
    {
      id: "rec-taxonomy",
      title: "Standardize Umbrella vs. Micro-Genre Tagging",
      evidence: `Top 3 broad tags ('${top3Genres.map((g) => g.genre).join("', '")}') cover ${top3CoveragePct}% of titles while averaging ${genres.avgGenresPerTitle} tags per title.`,
      action:
        "Separate regional origin labels ('International Movies/TV Shows') from thematic genres in editorial discovery pipelines so niche sub-genres remain visible.",
    },
    {
      id: "rec-metadata",
      title: "Close Country & Showrunner Metadata Gaps",
      evidence: `${geo.unspecifiedCountryCount.toLocaleString()} titles lack country tags and ${missingDirs.toLocaleString()} lack director/creator attribution.`,
      action:
        "Prioritize structured creator/showrunner and primary-origin enrichment on TV acquisitions so regional diversity reporting is not skewed by missing fields.",
    },
    {
      id: "rec-series-depth",
      title: "Benchmark Single-Season Retention vs. Multi-Season Depth",
      evidence: `${content.tvSeasonStats.oneSeasonSharePct}% of TV Shows in the active slice list only 1 season.`,
      action:
        "Pair catalogue season-depth distributions with internal engagement telemetry (not present in public metadata) before making commissioning adjustments.",
    },
    {
      id: "rec-coprod",
      title: "Index Co-Productions Without Double-Counting",
      evidence: `${geo.coProductionCount.toLocaleString()} multi-country titles (${geo.coProductionSharePct}%) span 2+ territories.`,
      action:
        "Always distinguish distinct title counts from country/genre credit counts in executive reporting to prevent inflated regional totals.",
    },
  ];

  return { insights, recommendations };
}
