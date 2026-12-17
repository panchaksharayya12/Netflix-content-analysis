# SCREENVAULT — Netflix Content Analysis Dashboard

An editorial streaming-catalogue intelligence dashboard analyzing **8,803 deduplicated Netflix Movies and TV Shows** across production territories, genre classifications, maturity ratings, runtime structures, and temporal acquisition cohorts.

![SCREENVAULT Cinematic Overview](screenshots/01-overview.png)

---

## Live Deployment

- **Live Dashboard:** [SCREENVAULT — Netflix Content Analysis Dashboard](https://netflix-content-analysis-one.vercel.app/)
- **Direct Insights Link:** [SCREENVAULT — Insights Studio](https://netflix-content-analysis-one.vercel.app/insights)
- **GitHub Repository:** [panchaksharayya12/Netflix-content-analysis](https://github.com/panchaksharayya12/Netflix-content-analysis)

---

## 1. Project Overview

**SCREENVAULT** avoids generic red-and-black streaming templates in favor of a film-festival archive aesthetic built around Midnight Aubergine (`#171421`), Electric Lime (`#D7F36A`), Soft Lavender (`#B8A7E8`), Coral (`#FF786B`), Warm White (`#F3EFE8`), and Muted Grey (`#898596`). Editorial serif display headings (**Playfair Display**) are paired with clean UI typography (**Plus Jakarta Sans**) and tabular numerals (**JetBrains Mono**).

Every metric, chart, world map polygon, and executive insight across all seven views is calculated deterministically from cleaned catalogue metadata. The dashboard enforces strict anti-double-counting logic across comma-separated tags and never invents viewing hours, subscriber numbers, or revenue.

---

## 2. How It Works (Architecture & Data Flow)

```text
data/raw/netflix_titles.csv (8,807 rows)
        |
        v  scripts/prepare_data.py (validation, column-shift repair, NFKC deduplication)
data/processed/netflix_titles_clean.csv (8,803 rows) + data_quality_report.json
        |
        v  public/data/netflix_catalog.json + public/data/title_artwork.json (179 indexed + 78 local posters)
        |
        v  CatalogProvider (single client fetch -> synchronous filtering in < 5 ms)
        |
        +--> 7 Next.js App Router Views + Dossier Modal + /api/artwork + RFC 4180 CSV Export
```

1. **Offline Validation & Cleaning (`scripts/prepare_data.py`):**
   - Validates all 12 source columns and verifies allowed enumerations (`Movie` / `TV Show`).
   - Repairs `3` stand-up specials (`s5542`, `s5795`, `s5814`) whose minute runtimes were shifted into the `rating` column in the upstream Kaggle CSV.
   - Deduplicates records on NFKC-normalized `(title, type, release_year)`, removing `4` duplicate entries (`s7346`, `s6706`, `s8023`, `s6530`) while retaining the most recently added `show_id`.
   - Emits `data/processed/netflix_titles_clean.csv`, `data/processed/data_quality_report.json`, and `public/data/netflix_catalog.json`.

2. **Title-Specific Artwork Pipeline (`scripts/fetch_artwork.py` & `/api/artwork`):**
   - Matches titles against unauthenticated public metadata endpoints (**TVMaze**, **iTunes Search API**, and **Wikipedia PageImages**) using normalized title verification.
   - Pre-caches `78` official title posters under `public/posters/` and `179` verified artwork mappings in `public/data/title_artwork.json`.
   - Resolves unseen titles dynamically in **Title Explorer** through `/api/artwork` with server-side caching, and renders deterministic Criterion-inspired **Archival Monograph Plates** whenever an obscure regional title has no external artwork rather than repeating stock photos.

3. **Client Store & Zero-Double-Counting Filter Engine:**
   - `CatalogProvider` fetches the prepared JSON payload once on load behind a skeleton placeholder.
   - Multi-select facet filters (`Movies` / `TV Shows`, `Countries`, `Genres`, `Ratings`, `Release Year`, and search) evaluate per-title set intersection (`filterTitles`) so multi-country co-productions and multi-genre titles are never counted twice.
   - Genre and country aggregations distinguish **unique title totals** from **exploded tag credits** and deduplicate macro-regional totals using `Set<showId>`.

4. **Interactive Visualizations & Safe Export:**
   - Custom Midnight Aubergine chart tooltips, click-to-filter bar segments, Natural Earth world choropleth polygons (`d3-geo` + `topojson-client`), and CSV downloads (`buildCsvExport`) protected against spreadsheet formula injection (`=`, `+`, `-`, `@`).

---

## 3. Website Screenshots

### Spotlight Overview & Poster Exhibition
![Cinematic Overview — Spotlight & KPIs](screenshots/01-overview.png)
*Chapter 01 (`/`): 1925–2021 archive masthead, animated KPI cards, radial ratio gauges, and format split.*

![Recently Added Poster Exhibition](screenshots/09-poster-exhibition.png)
*Chapter 01 (`/`): Asymmetric exhibition pairing the 2:3 spotlight poster card (`#S1` Dick Johnson Is Dead) with recent additions (`#S2`–`#S5`).*

### Analytics Chapters Across All Views

| Content Analysis (`/content`) | Genre Intelligence (`/genres`) |
|---|---|
| ![Content Analysis](screenshots/02-content.png) | ![Genre Intelligence](screenshots/03-genres.png) |

| Global Content Map (`/geography`) | Release & Catalogue Trends (`/trends`) |
|---|---|
| ![Global Content Map](screenshots/04-geography.png) | ![Release & Catalogue Trends](screenshots/05-trends.png) |

| Title Explorer (`/explorer`) | Insights Studio (`/insights`) |
|---|---|
| ![Title Explorer](screenshots/06-explorer.png) | ![Insights Studio](screenshots/07-insights.png) |

### Responsive Mobile Layout (`390px`)
![Mobile Overview Layout](screenshots/08-mobile-overview.png)

---

## 4. Pin-to-Pin Project Report

A full, human-written analytical and engineering report covering dataset auditing, repair ledgers, live bug fixes, verified quantitative findings, and methodology is documented in:

- **[docs/PROJECT_REPORT.md](docs/PROJECT_REPORT.md)** — Complete Pin-to-Pin Analytical & Engineering Report
- [docs/DATA_METHODOLOGY.md](docs/DATA_METHODOLOGY.md) — Cleaning Rules & Anti-Double-Counting Specification
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — System & Design Architecture Notes

### Key Verified Findings (`8,803` Clean Titles)
- **Format Split:** `6,128` Movies (`69.6%`) vs. `2,675` TV Shows (`30.4%`), a `2.29 : 1` ratio. Mean movie runtime is `99.6 min` (median `98 min`, IQR `87–114 min`); `67.0%` of TV Shows (`1,793` of `2,675`) list exactly `1 Season`.
- **Maturity Profile:** `TV-MA` (`3,204` titles) and `TV-14` (`2,160` titles) lead individual certificates. The **Mature & Adult Tier** (`TV-MA`, `R`, `NC-17`) covers `4,006` titles (`45.5%` of the archive).
- **Genre Concentration:** `International Movies` (`2,749`), `Dramas` (`2,425`), and `Comedies` (`1,672`) lead individual shelves, covering `4,335` distinct titles (`49.2%`) without double-counting. Strongest pairing: `Dramas x International Movies` (`1,481` titles).
- **Production Geography:** `United States` (`3,689`), `India` (`1,046`, `92.0%` films), and `United Kingdom` (`806`) collectively appear on `5,216` titles (`65.4%` of all `7,972` country-tagged titles). Top co-production corridor: `United Kingdom <-> United States` (`279` titles).
- **Acquisition Trajectory:** Platform additions peaked in `2019` (`2,014` titles). After a `2018` film-heavy surge (`25.0%` TV share), TV Shows expanded steadily each year: `29.3%` (`2019`) -> `31.7%` (`2020`) -> `33.7%` (`2021` through September 25). Roughly `72.8%` (`6,397` of `8,793` dated entries) were added within `0–4` years of release.

---

## 5. Dataset Attribution

- **Source:** [Netflix Movies and TV Shows (Kaggle)](https://www.kaggle.com/datasets/shivamb/netflix-shows) compiled by Shivam Bansal
- **License:** CC0: Public Domain
- **Coverage:** Original release years `1925–2021`; Netflix additions indexed from `2008-01-01` through `2021-09-25`

---

## 6. Technology Stack

- **Application:** Next.js 15 (App Router), React 19, TypeScript (strict)
- **Styling & Interaction:** Tailwind CSS 3, Framer Motion 12, Lucide React
- **Visualizations & Geo:** Recharts 3, `d3-geo`, `topojson-client`, `world-atlas`
- **Data Pipeline:** Python 3 (`scripts/prepare_data.py`, `scripts/fetch_artwork.py`)
- **Testing & Linting:** Vitest 3, Testing Library (`@testing-library/react`, `@testing-library/jest-dom`), ESLint

---

## 7. Installation & Running Locally

### Prerequisites
- Node.js `>= 20.18.0` and npm `>= 10`
- Python `>= 3.11` (optional; only needed to re-run raw CSV processing)

### Commands
```bash
# Install dependencies
npm install

# (Optional) Re-run dataset cleaning & audit generation
npm run prepare-data

# Run development server (http://localhost:3000)
npm run dev

# Run automated unit, dataset-integrity, and component tests (18 tests)
npm test

# Typecheck and create production build
npm run typecheck
npm run build

# Serve production build
npm run start
```

---

## 8. Important Limitations

- **Metadata Only:** Contains no viewing hours, completion rates, subscriber metrics, churn, budgets, or revenue. Catalogue volume must not be equated with audience demand.
- **Origin vs. Availability:** `country` denotes production origin rather than streaming licensing availability in local storefronts.
- **September 2021 Cutoff:** Additions end on `2021-09-25`; lower `2021` totals reflect an incomplete calendar year plus pandemic production slowdowns.
- **Unimputed Missingness:** Director credits (`2,633` clean titles), cast (`825`), country (`831`), and `date_added` (`10`) are omitted in the public feed and explicitly surfaced rather than fabricated.

---

## 9. Repository Structure

```text
netflix-content-analysis/
├── data/
│   ├── raw/netflix_titles.csv            # Canonical Kaggle dataset (8,807 rows)
│   └── processed/
│       ├── netflix_titles_clean.csv      # Cleaned tabular CSV (8,803 rows)
│       └── data_quality_report.json      # Audit ledger of repairs & duplicates
├── docs/
│   ├── PROJECT_REPORT.md                 # Complete pin-to-pin project report
│   ├── ARCHITECTURE.md                   # System architecture & layout structure
│   └── DATA_METHODOLOGY.md               # Cleaning rules & deduplication methodology
├── public/
│   ├── data/
│   │   ├── netflix_catalog.json          # Cleaned catalog JSON loaded by UI
│   │   └── title_artwork.json            # Pre-indexed title poster manifest (179 rows)
│   ├── images/                           # 9 cinema-themed editorial photographs
│   └── posters/                          # 78 locally cached official title posters
├── screenshots/                          # 9 verified desktop & mobile screenshots
├── scripts/
│   ├── prepare_data.py                   # Validation, cleaning & deduplication pipeline
│   └── fetch_artwork.py                  # Public metadata poster resolver
├── src/
│   ├── app/                              # 7 Next.js App Router pages + /api/artwork
│   ├── components/                       # UI cards, global filter bar, map & modals
│   ├── context/                          # Single-fetch CatalogContext store
│   ├── hooks/                            # On-demand title artwork lookup hook
│   └── lib/                              # Analytics engine, filters, CSV & ISO map
├── tests/                                # Vitest unit, integrity & UI component suites
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── vitest.config.ts
```

---

## 10. Future Improvements

- Extend `scripts/prepare_data.py` to support incremental ingest from newer multi-year catalogue snapshots post-2021.
- Add URL query-parameter serialization (`?type=Movie&country=India`) for shareable deep-linked filter states.
- Build a director/actor collaboration network view across top co-production corridors.
