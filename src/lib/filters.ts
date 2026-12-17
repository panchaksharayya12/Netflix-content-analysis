import type {
  ContentType,
  FacetOption,
  FilterOptions,
  FilterState,
  TitleRecord,
} from "./types";

export function createDefaultFilters(titles: TitleRecord[]): FilterState {
  if (titles.length === 0) {
    return {
      search: "",
      types: [],
      countries: [],
      genres: [],
      ratings: [],
      releaseYearRange: [1925, 2021],
      addedYearRange: null,
    };
  }

  let minYear = Infinity;
  let maxYear = -Infinity;
  for (const t of titles) {
    if (t.releaseYear < minYear) minYear = t.releaseYear;
    if (t.releaseYear > maxYear) maxYear = t.releaseYear;
  }

  return {
    search: "",
    types: [],
    countries: [],
    genres: [],
    ratings: [],
    releaseYearRange: [minYear, maxYear],
    addedYearRange: null,
  };
}

export function extractFilterOptions(titles: TitleRecord[]): FilterOptions {
  const countryMap = new Map<string, number>();
  const genreMap = new Map<string, number>();
  const ratingMap = new Map<string, number>();

  let minReleaseYear = Infinity;
  let maxReleaseYear = -Infinity;
  let minAddedYear = Infinity;
  let maxAddedYear = -Infinity;

  for (const t of titles) {
    if (t.releaseYear < minReleaseYear) minReleaseYear = t.releaseYear;
    if (t.releaseYear > maxReleaseYear) maxReleaseYear = t.releaseYear;
    if (t.addedYear !== null) {
      if (t.addedYear < minAddedYear) minAddedYear = t.addedYear;
      if (t.addedYear > maxAddedYear) maxAddedYear = t.addedYear;
    }

    // Each title's arrays are already deduplicated, so each title counts once per tag.
    for (const c of t.countries) {
      countryMap.set(c, (countryMap.get(c) ?? 0) + 1);
    }
    for (const g of t.genres) {
      genreMap.set(g, (genreMap.get(g) ?? 0) + 1);
    }
    ratingMap.set(t.rating, (ratingMap.get(t.rating) ?? 0) + 1);
  }

  const sortByCountDesc = (entries: Iterable<[string, number]>): FacetOption[] =>
    Array.from(entries)
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));

  return {
    countries: sortByCountDesc(countryMap.entries()),
    genres: sortByCountDesc(genreMap.entries()),
    ratings: sortByCountDesc(ratingMap.entries()),
    minReleaseYear: Number.isFinite(minReleaseYear) ? minReleaseYear : 1925,
    maxReleaseYear: Number.isFinite(maxReleaseYear) ? maxReleaseYear : 2021,
    minAddedYear: Number.isFinite(minAddedYear) ? minAddedYear : 2008,
    maxAddedYear: Number.isFinite(maxAddedYear) ? maxAddedYear : 2021,
  };
}

/**
 * Evaluates each unique TitleRecord once in a single O(n) pass.
 * Multi-value fields (countries, genres) use set intersection so co-productions
 * and cross-genre titles are never duplicated or double-counted in results.
 */
export function filterTitles(titles: TitleRecord[], filters: FilterState): TitleRecord[] {
  const query = filters.search.trim().toLowerCase();
  const typeSet = filters.types.length > 0 ? new Set<ContentType>(filters.types) : null;
  const countrySet = filters.countries.length > 0 ? new Set(filters.countries) : null;
  const genreSet = filters.genres.length > 0 ? new Set(filters.genres) : null;
  const ratingSet = filters.ratings.length > 0 ? new Set(filters.ratings) : null;
  const [minRel, maxRel] = filters.releaseYearRange;
  const addedRange = filters.addedYearRange;

  const result: TitleRecord[] = [];

  for (const title of titles) {
    if (typeSet && !typeSet.has(title.type)) continue;
    if (title.releaseYear < minRel || title.releaseYear > maxRel) continue;
    if (ratingSet && !ratingSet.has(title.rating)) continue;

    if (addedRange) {
      if (title.addedYear === null) continue;
      if (title.addedYear < addedRange[0] || title.addedYear > addedRange[1]) continue;
    }

    if (countrySet && !title.countries.some((c) => countrySet.has(c))) continue;
    if (genreSet && !title.genres.some((g) => genreSet.has(g))) continue;

    if (query) {
      const haystack =
        title.title.toLowerCase() +
        " " +
        title.showId.toLowerCase() +
        " " +
        title.directors.join(" ").toLowerCase() +
        " " +
        title.cast.join(" ").toLowerCase() +
        " " +
        title.countries.join(" ").toLowerCase() +
        " " +
        title.genres.join(" ").toLowerCase() +
        " " +
        title.description.toLowerCase();
      if (!haystack.includes(query)) continue;
    }

    result.push(title);
  }

  return result;
}

export function countActiveFilters(filters: FilterState, defaults: FilterState): number {
  let count = 0;
  if (filters.search.trim().length > 0) count += 1;
  if (filters.types.length > 0) count += 1;
  if (filters.countries.length > 0) count += 1;
  if (filters.genres.length > 0) count += 1;
  if (filters.ratings.length > 0) count += 1;
  if (
    filters.releaseYearRange[0] !== defaults.releaseYearRange[0] ||
    filters.releaseYearRange[1] !== defaults.releaseYearRange[1]
  ) {
    count += 1;
  }
  if (filters.addedYearRange !== null) count += 1;
  return count;
}
