"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  countActiveFilters,
  createDefaultFilters,
  extractFilterOptions,
  filterTitles,
} from "@/lib/filters";
import type {
  CatalogDataset,
  ContentType,
  DataQualityReport,
  FilterOptions,
  FilterState,
  TitleRecord,
} from "@/lib/types";

interface CatalogContextValue {
  isLoading: boolean;
  error: string | null;
  meta: DataQualityReport | null;
  artworkMap: Record<string, string>;
  allTitles: TitleRecord[];
  filteredTitles: TitleRecord[];
  filters: FilterState;
  defaultFilters: FilterState;
  filterOptions: FilterOptions;
  activeFilterCount: number;
  selectedTitle: TitleRecord | null;
  setSelectedTitle: (title: TitleRecord | null) => void;
  setSearch: (search: string) => void;
  toggleType: (type: ContentType) => void;
  toggleCountry: (country: string) => void;
  setCountries: (countries: string[]) => void;
  toggleGenre: (genre: string) => void;
  setGenres: (genres: string[]) => void;
  toggleRating: (rating: string) => void;
  setReleaseYearRange: (range: [number, number]) => void;
  setAddedYearRange: (range: [number, number] | null) => void;
  resetFilters: () => void;
}

const CatalogContext = createContext<CatalogContextValue | undefined>(undefined);

let cachedDatasetPromise: Promise<CatalogDataset> | null = null;
let cachedArtworkPromise: Promise<Record<string, string>> | null = null;

function loadCatalogOnce(): Promise<CatalogDataset> {
  if (!cachedDatasetPromise) {
    cachedDatasetPromise = fetch("/data/netflix_catalog.json").then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to load catalog dataset (${res.status})`);
      }
      return res.json() as Promise<CatalogDataset>;
    });
  }
  return cachedDatasetPromise;
}

function loadArtworkOnce(): Promise<Record<string, string>> {
  if (!cachedArtworkPromise) {
    cachedArtworkPromise = fetch("/data/title_artwork.json")
      .then((res) => (res.ok ? (res.json() as Promise<Record<string, string>>) : {}))
      .catch(() => ({}));
  }
  return cachedArtworkPromise;
}

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [dataset, setDataset] = useState<CatalogDataset | null>(null);
  const [artworkMap, setArtworkMap] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>(() => createDefaultFilters([]));
  const [selectedTitle, setSelectedTitle] = useState<TitleRecord | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([loadCatalogOnce(), loadArtworkOnce()])
      .then(([data, art]) => {
        if (!active) return;
        setDataset(data);
        setArtworkMap(art);
        setFilters(createDefaultFilters(data.titles));
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load Netflix catalog");
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const allTitles = useMemo(() => dataset?.titles ?? [], [dataset]);
  const defaultFilters = useMemo(() => createDefaultFilters(allTitles), [allTitles]);
  const filterOptions = useMemo(() => extractFilterOptions(allTitles), [allTitles]);

  const filteredTitles = useMemo(
    () => filterTitles(allTitles, filters),
    [allTitles, filters]
  );

  const activeFilterCount = useMemo(
    () => countActiveFilters(filters, defaultFilters),
    [filters, defaultFilters]
  );

  const setSearch = useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search }));
  }, []);

  const toggleType = useCallback((type: ContentType) => {
    setFilters((prev) => {
      const exists = prev.types.includes(type);
      return {
        ...prev,
        types: exists ? prev.types.filter((t) => t !== type) : [...prev.types, type],
      };
    });
  }, []);

  const toggleValue = useCallback(
    (field: "countries" | "genres" | "ratings", value: string) => {
      setFilters((prev) => {
        const current = prev[field];
        const exists = current.includes(value);
        return {
          ...prev,
          [field]: exists ? current.filter((item) => item !== value) : [...current, value],
        };
      });
    },
    []
  );

  const toggleCountry = useCallback(
    (country: string) => toggleValue("countries", country),
    [toggleValue]
  );

  const setCountries = useCallback((countries: string[]) => {
    setFilters((prev) => ({ ...prev, countries }));
  }, []);

  const toggleGenre = useCallback(
    (genre: string) => toggleValue("genres", genre),
    [toggleValue]
  );

  const setGenres = useCallback((genres: string[]) => {
    setFilters((prev) => ({ ...prev, genres }));
  }, []);

  const toggleRating = useCallback(
    (rating: string) => toggleValue("ratings", rating),
    [toggleValue]
  );

  const setReleaseYearRange = useCallback((releaseYearRange: [number, number]) => {
    setFilters((prev) => ({ ...prev, releaseYearRange }));
  }, []);

  const setAddedYearRange = useCallback((addedYearRange: [number, number] | null) => {
    setFilters((prev) => ({ ...prev, addedYearRange }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, [defaultFilters]);

  const value = useMemo<CatalogContextValue>(
    () => ({
      isLoading,
      error,
      meta: dataset?.meta ?? null,
      artworkMap,
      allTitles,
      filteredTitles,
      filters,
      defaultFilters,
      filterOptions,
      activeFilterCount,
      selectedTitle,
      setSelectedTitle,
      setSearch,
      toggleType,
      toggleCountry,
      setCountries,
      toggleGenre,
      setGenres,
      toggleRating,
      setReleaseYearRange,
      setAddedYearRange,
      resetFilters,
    }),
    [
      isLoading,
      error,
      dataset,
      artworkMap,
      allTitles,
      filteredTitles,
      filters,
      defaultFilters,
      filterOptions,
      activeFilterCount,
      selectedTitle,
      setSearch,
      toggleType,
      toggleCountry,
      setCountries,
      toggleGenre,
      setGenres,
      toggleRating,
      setReleaseYearRange,
      setAddedYearRange,
      resetFilters,
    ]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error("useCatalog must be used inside a CatalogProvider");
  }
  return ctx;
}

export function useOptionalCatalog(): CatalogContextValue | undefined {
  return useContext(CatalogContext);
}
