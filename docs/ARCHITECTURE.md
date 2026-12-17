# SCREENVAULT — System & Visual Architecture

## 1. Visual Design System — Cinematic Editorial Intelligence

SCREENVAULT adopts a film-festival retrospective and archival monograph aesthetic distinct from both generic red-on-black streaming clones and corporate sales dashboards:

| Token | Hex | Role |
|---|---|---|
| Midnight Aubergine | `#171421` | Primary canvas background |
| Elevated Aubergine | `#1E1A2B` / `#241F34` | Editorial cards & interactive panels |
| Electric Lime | `#D7F36A` | Primary focal accent, Movie series, active chapter state |
| Soft Lavender | `#B8A7E8` | Secondary accent, TV Show series, editorial italics |
| Coral | `#FF786B` | Outliers, peak/mature indicators, selected map territories |
| Warm White | `#F3EFE8` | High-contrast archival headlines & data figures |
| Muted Grey | `#898596` | Metadata labels, axes, caveats |

Typography combines **Playfair Display** (editorial headings and card titles), **Plus Jakarta Sans** (UI controls and narrative commentary), and **JetBrains Mono** (`tabular-nums` for analytics, folio IDs, and axis labels).

## 2. Application Architecture

- **Data Pipeline (`scripts/prepare_data.py` & `scripts/fetch_artwork.py`):** Python 3 pipelines validate raw CSV rows, repair misaligned fields, deduplicate titles, emit `public/data/netflix_catalog.json` alongside `data/processed/netflix_titles_clean.csv` and `data/processed/data_quality_report.json`, and pre-cache verified title-specific posters in `public/posters/` + `public/data/title_artwork.json`.
- **On-Demand Artwork Route (`src/app/api/artwork/route.ts`):** Server-cached lookup resolving title-specific posters for searched/paginated items via TVMaze, iTunes Search, and Wikipedia PageImages, falling back cleanly to curated Midnight-Aubergine cinema stills in `public/images/` (`hero-screening.jpg`, `cinema-projector.jpg`, `cinema-reels.jpg`, and genre-themed stills).
- **Single-Fetch Shared Context (`src/context/CatalogContext.tsx`):** Fetches and caches the cleaned 8,803-title catalogue once on mount while displaying a layout-matched `DashboardSkeleton`, keeping Next.js SSR payloads small and enabling instant (<5 ms) multi-dimensional cross-filtering across all 7 routes.
- **Pure Analytics Core (`src/lib/`):**
  - `filters.ts`: Set-intersection filtering avoiding double-counting.
  - `analytics.ts`: Deterministic computation for all 7 pages plus dynamic `InsightsReport` synthesis.
  - `countryMap.ts`: Maps all 122 normalized dataset countries to ISO-3166 numeric codes (`world-atlas/countries-110m.json`) and macro-regions.
  - `csv.ts`: RFC 4180 CSV serialization with formula-injection neutralization.
- **Seven App Router Pages:**
  1. `/` — Cinematic Overview
  2. `/content` — Content Analysis
  3. `/genres` — Genre Intelligence
  4. `/geography` — Global Content Map (interactive SVG choropleth via `d3-geo` + `topojson-client`)
  5. `/trends` — Release & Catalogue Trends
  6. `/explorer` — Title Explorer (cards/table, sorting, pagination, dossier modal, CSV export)
  7. `/insights` — Insights Studio
