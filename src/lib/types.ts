export type ContentType = "Movie" | "TV Show";

export interface TitleRecord {
  showId: string;
  type: ContentType;
  title: string;
  directors: string[];
  cast: string[];
  countries: string[];
  primaryCountry: string;
  dateAdded: string | null;
  addedYear: number | null;
  addedMonth: number | null;
  releaseYear: number;
  rating: string;
  durationRaw: string;
  durationMinutes: number | null;
  seasons: number | null;
  genres: string[];
  primaryGenre: string;
  description: string;
}

export interface DataQualityReport {
  source: {
    dataset: string;
    author: string;
    license: string;
    rawFile: string;
    generatedAt: string;
  };
  rowCounts: {
    rawRows: number;
    duplicatesRemoved: number;
    cleanTitles: number;
    movies: number;
    tvShows: number;
  };
  missingValuesRaw: Record<string, number>;
  missingValuesClean: {
    directors: number;
    cast: number;
    countries: number;
    dateAdded: number;
    ratingUnknown: number;
  };
  cleaningActions: {
    repairedColumnShifts: Array<{
      show_id: string;
      title: string;
      original_rating: string;
      original_duration: string;
      repaired_rating: string;
      repaired_duration: string;
    }>;
    emptyCountryTokensRemoved: number;
    removedDuplicates: Array<{
      keptShowId: string;
      keptTitle: string;
      keptDateAdded: string | null;
      droppedShowId: string;
      droppedTitle: string;
      droppedDateAdded: string | null;
      type: ContentType;
      releaseYear: number;
    }>;
  };
  summary: {
    uniqueCountries: number;
    uniqueGenres: number;
    releaseYearRange: [number, number];
    dateAddedRange: [string, string];
    avgMovieDurationMinutes: number;
    ratingDistribution: Record<string, number>;
    countriesList: string[];
    genresList: string[];
  };
}

export interface CatalogDataset {
  meta: DataQualityReport;
  titles: TitleRecord[];
}

export interface FilterState {
  search: string;
  types: ContentType[];
  countries: string[];
  genres: string[];
  ratings: string[];
  releaseYearRange: [number, number];
  addedYearRange: [number, number] | null;
}

export interface FacetOption {
  value: string;
  count: number;
}

export interface FilterOptions {
  countries: FacetOption[];
  genres: FacetOption[];
  ratings: FacetOption[];
  minReleaseYear: number;
  maxReleaseYear: number;
  minAddedYear: number;
  maxAddedYear: number;
}

export interface OverviewMetrics {
  totalTitles: number;
  movies: number;
  tvShows: number;
  movieSharePct: number;
  tvShowSharePct: number;
  uniqueCountries: number;
  uniqueGenres: number;
  avgMovieDurationMinutes: number;
  medianMovieDurationMinutes: number;
  avgTvSeasons: number;
  coProductionCount: number;
  unspecifiedCountryCount: number;
  recentlyAdded: TitleRecord[];
  typeDistribution: Array<{
    type: ContentType;
    count: number;
    sharePct: number;
  }>;
}

export interface RatingDistributionItem {
  rating: string;
  tier: "Mature & Adult" | "Teens" | "Family & Kids" | "Unrated & Unknown";
  total: number;
  movies: number;
  tvShows: number;
  sharePct: number;
}

export interface DurationBucketItem {
  bucket: string;
  count: number;
  sharePct: number;
}

export interface SeasonBreakdownItem {
  label: string;
  seasons: number;
  count: number;
  sharePct: number;
}

export interface DecadeRuntimePoint {
  decade: string;
  movieCount: number;
  meanMinutes: number;
  medianMinutes: number;
}

export interface ContentAnalysisMetrics {
  ratingDistribution: RatingDistributionItem[];
  maturityTiers: Array<{
    tier: string;
    total: number;
    movies: number;
    tvShows: number;
    sharePct: number;
  }>;
  movieDurationBuckets: DurationBucketItem[];
  movieDurationStats: {
    count: number;
    min: number;
    p25: number;
    median: number;
    mean: number;
    p75: number;
    max: number;
    longestMovie: TitleRecord | null;
    shortestMovie: TitleRecord | null;
  };
  decadeRuntimeTrend: DecadeRuntimePoint[];
  tvSeasonBreakdown: SeasonBreakdownItem[];
  tvSeasonStats: {
    count: number;
    mean: number;
    median: number;
    max: number;
    oneSeasonSharePct: number;
    longestShow: TitleRecord | null;
  };
  typeComparison: Array<{
    metric: string;
    movieValue: string;
    tvValue: string;
  }>;
  releaseToAddLag: Array<{
    bucket: string;
    movies: number;
    tvShows: number;
    total: number;
  }>;
}

export interface GenreMetricItem {
  genre: string;
  totalTitles: number;
  movies: number;
  tvShows: number;
  shareOfCatalogPct: number;
  movieSharePct: number;
  tvSharePct: number;
  avgReleaseYear: number;
}

export interface GenrePairingItem {
  genreA: string;
  genreB: string;
  count: number;
  shareOfCatalogPct: number;
}

export interface GenreTrendPoint {
  year: number;
  [genreOrYear: string]: number;
}

export interface GenreIntelligenceMetrics {
  uniqueGenres: number;
  totalGenreCredits: number;
  avgGenresPerTitle: number;
  multiGenreTitlesCount: number;
  multiGenreSharePct: number;
  top10Genres: GenreMetricItem[];
  allGenres: GenreMetricItem[];
  topPairings: GenrePairingItem[];
  topTrendGenreNames: string[];
  genreTrendsByAddedYear: GenreTrendPoint[];
}

export interface CountryMetricItem {
  country: string;
  isoNumeric: string | null;
  region: string;
  totalTitles: number;
  movies: number;
  tvShows: number;
  soloTitles: number;
  coProductionTitles: number;
  shareOfCatalogPct: number;
  movieSharePct: number;
  avgMovieDurationMinutes: number | null;
}

export interface CoProductionCorridorItem {
  countryA: string;
  countryB: string;
  count: number;
  movies: number;
  tvShows: number;
}

export interface GlobalMapMetrics {
  uniqueCountries: number;
  titlesWithCountry: number;
  unspecifiedCountryCount: number;
  coProductionCount: number;
  coProductionSharePct: number;
  totalCountryCredits: number;
  countries: CountryMetricItem[];
  top15Countries: CountryMetricItem[];
  topCorridors: CoProductionCorridorItem[];
  regionalBreakdown: Array<{
    region: string;
    uniqueTitles: number;
    movies: number;
    tvShows: number;
    sharePct: number;
  }>;
}

export interface CohortMatrixRow {
  releaseEra: string;
  total: number;
  countsByAddedYear: Record<number, number>;
}

export interface ReleaseTrendsMetrics {
  byReleaseYear: Array<{
    year: number;
    movies: number;
    tvShows: number;
    total: number;
  }>;
  byAddedYear: Array<{
    year: number;
    movies: number;
    tvShows: number;
    total: number;
    tvSharePct: number;
  }>;
  byAddedMonth: Array<{
    month: number;
    monthName: string;
    movies: number;
    tvShows: number;
    total: number;
  }>;
  byDecade: Array<{
    decade: string;
    movies: number;
    tvShows: number;
    total: number;
    tvSharePct: number;
  }>;
  cohortYears: number[];
  cohortMatrix: CohortMatrixRow[];
  cohortMaxCell: number;
  undatedCount: number;
  peakAddedYear: { year: number; total: number } | null;
  peakReleaseYear: { year: number; total: number } | null;
}

export interface EditorialInsight {
  id: string;
  category:
    | "Genre Concentration"
    | "Format Mix"
    | "Geography"
    | "Catalogue Cadence"
    | "Metadata & Limitations";
  accent: "lime" | "lavender" | "coral";
  headline: string;
  metricValue: string;
  metricLabel: string;
  finding: string;
  implication: string;
  caveat: string;
}

export interface InsightsReport {
  insights: EditorialInsight[];
  recommendations: Array<{
    id: string;
    title: string;
    evidence: string;
    action: string;
  }>;
}
