# SCREENVAULT — Complete Analytical & Engineering Project Report

**Project Name:** SCREENVAULT  
**Project Title:** Netflix Content Analysis Dashboard  
**Live Deployment:** [https://netflix-content-analysis-one.vercel.app/](https://netflix-content-analysis-one.vercel.app/) ([Insights Studio](https://netflix-content-analysis-one.vercel.app/insights))  
**Repository:** `https://github.com/panchaksharayya12/Netflix-content-analysis.git`  
**Prepared Dataset Scope:** Netflix Movies and TV Shows (Kaggle, Shivam Bansal, CC0: Public Domain), snapshot through September 25, 2021  

---

## 1. Executive Summary

Most public streaming dashboards stop at plotting raw CSV columns into generic red-and-black charts. In practice, that approach produces three silent errors in the Kaggle Netflix dataset: four duplicate title entries inflate catalogue counts, three stand-up specials carry duration strings in the `rating` column, and naive joins on comma-separated countries or genres double-count titles across aggregations.

**SCREENVAULT** was engineered to solve both the data reliability problem and the presentation problem simultaneously. On the analytical side, a reproducible Python cleaning pipeline (`scripts/prepare_data.py`) validates schema integrity, repairs known CSV alignment defects, deduplicates records by normalized title identity, and produces an auditable quality ledger alongside a typed TypeScript analytics engine (`src/lib/analytics.ts`) verified by automated Vitest tests. On the visual side, the interface uses a film-festival dossier aesthetic (Midnight Aubergine `#171421`, Electric Lime `#D7F36A`, Soft Lavender `#B8A7E8`, Coral `#FF786B`, Warm White `#F3EFE8`, and Muted Grey `#898596`) pairing **Playfair Display** editorial headings, **Plus Jakarta Sans** UI typography, and tabular **JetBrains Mono** figures.

---

## 2. Dataset Audit & Cleaning Methodology

### 2.1 Raw Input Characteristics
The source dataset (`data/raw/netflix_titles.csv`) contains **8,807 rows** across **12 columns**:
`show_id`, `type`, `title`, `director`, `cast`, `country`, `date_added`, `release_year`, `rating`, `duration`, `listed_in`, `description`.

Raw profiling uncovered the following missing-value distribution and structural anomalies:

| Field | Missing in Raw CSV | Post-Clean Handling |
|---|---:|---|
| `show_id` | 0 | Unique identifier (`s1` – `s8807`) |
| `type` | 0 | Validated enum: `Movie` or `TV Show` |
| `title` | 0 | NFKC Unicode normalized, whitespace collapsed |
| `director` | 2,634 | Preserved as `[]` (`2,633` in clean set; 29.9%) |
| `cast` | 825 | Preserved as `[]` (`825` in clean set; 9.4%) |
| `country` | 831 | Preserved as `[]` (`831` in clean set; 9.4%); `7` empty comma tokens removed |
| `date_added` | 10 | Parsed to ISO `YYYY-MM-DD`; 10 undated TV records retained as `null` |
| `release_year` | 0 | Integer (`1925` – `2021`) |
| `rating` | 4 | Missing + 3 repaired rows standardized to `"Unknown"` (`7` total) |
| `duration` | 3 | Missing values repaired from shifted `rating` field (`0` missing post-clean) |
| `listed_in` | 0 | Split and deduplicated into `genres: string[]` (`42` unique shelves) |
| `description` | 0 | Whitespace normalized |

### 2.2 Specific Data Repairs Applied

1. **Column-Shift Repair (3 Records):**  
   Three Louis C.K. stand-up specials carried their minute runtime inside `rating` while leaving `duration` blank:
   - `s5542` (*Louis C.K. 2017*): `rating = "74 min"`, `duration = ""` -> repaired to `durationMinutes = 74`, `rating = "Unknown"`
   - `s5795` (*Louis C.K.: Hilarious*): `rating = "84 min"`, `duration = ""` -> repaired to `durationMinutes = 84`, `rating = "Unknown"`
   - `s5814` (*Louis C.K.: Live at the Comedy Store*): `rating = "66 min"`, `duration = ""` -> repaired to `durationMinutes = 66`, `rating = "Unknown"`

2. **Title Deduplication (4 Records Removed):**  
   While all `8,807` `show_id` keys were distinct, grouping on NFKC-normalized `(title.casefold(), type, release_year)` revealed four true duplicate entries differing only in letter casing or trailing non-breaking spaces (`\u00a0`):
   - *Love in a Puff* (`Movie`, 2010): kept `s160` (`2021-09-01`), dropped `s7346` (`2018-08-01`)
   - *Esperando la carroza* (`Movie`, 1985): kept `s304` (`2021-08-05`), dropped `s6706` (`2018-07-15`)
   - *Sin senos si hay paraiso* (`TV Show`, 2018): kept `s1271` (`2021-02-25`), dropped `s8023` (`2019-01-11`)
   - *Consequences* (`Movie`, 2014): kept `s3372` (`2019-10-25`), dropped `s6530` (trailing `\u00a0`)

   Removing these four duplicates yields the verified working catalogue of **8,803 unique titles**: **6,128 Movies (69.6%)** and **2,675 TV Shows (30.4%)**.

3. **Empty Country Token Cleanup:**  
   Seven entries contained leading or trailing commas in `country` (such as `", France, Algeria"`). Splitting and stripping empty tokens reduced country noise to **122 valid territories** (including historical territory labels `West Germany`, `East Germany`, and `Soviet Union` preserved verbatim from the source metadata).

4. **Anti-Double-Counting Architecture:**  
   - Multi-select filter matching (`Countries`, `Genres`, `Ratings`) evaluates set intersection on each `TitleRecord` once (`O(n)` single pass). Selecting both `United States` and `United Kingdom` returns the set union of titles involving either territory, never counting a US-UK co-production twice.
   - Multi-tag analytics explicitly distinguish **unique title counts** from **tag credit totals** (`19,311` genre tag credits across `8,803` titles; `10,007` country credits across `7,972` country-tagged titles), and macro-regional summaries deduplicate titles inside each geographic region using `Set<showId>`.

---

## 3. How the Application Works (End-to-End Architecture)

1. **Offline Data Preparation (`scripts/prepare_data.py`):**  
   Reads `data/raw/netflix_titles.csv`, runs validation assertions, writes the clean CSV (`data/processed/netflix_titles_clean.csv`), audit JSON (`data/processed/data_quality_report.json`), and compact application bundle (`public/data/netflix_catalog.json`).

2. **Title-Specific Artwork Resolution (`scripts/fetch_artwork.py` & `src/app/api/artwork/route.ts`):**  
   - During data prep, `fetch_artwork.py` queries unauthenticated public metadata endpoints (TVMaze for TV series, iTunes Search API for films, and Wikipedia PageImages with `pilicense=any` and strict title verification) to build `public/data/title_artwork.json` (`179` pre-indexed titles, including `78` locally saved posters under `public/posters/`).
   - At runtime, when a user searches or paginates into any of the remaining `8,803` titles in Title Explorer, the `useTitleArtwork` hook queries `/api/artwork`, which performs the same strict title-matched lookup with an in-memory server cache.
   - Titles without a verified external poster (such as niche regional films like *Deep* `#S440`) render a deterministic Criterion-style `ArchivalMonographPlate` featuring unique concentric aperture SVG geometry, primary genre, origin country, and director credit rather than repeating mismatched stock photos.

3. **Single-Fetch Client Store (`src/context/CatalogContext.tsx`):**  
   Fetches `/data/netflix_catalog.json` and `/data/title_artwork.json` once on mount behind a layout-matched loading skeleton (`DashboardSkeleton`). Holding all `8,803` typed records in client memory allows synchronous multi-dimensional filtering (`filterTitles`) in under 5 ms across all seven App Router pages with zero server round-trips when toggling facets.

4. **Interactive Visualizations & Export:**  
   - Charts built with Recharts (`BarChart`, `LineChart`, `AreaChart`, `PieChart`) use custom Midnight Aubergine tooltips (`EditorialChartTooltip`) and click-to-filter bar interactions.
   - The **Global Content Map** renders a Natural Earth SVG choropleth (`d3-geo` + `topojson-client` + `world-atlas/countries-110m.json`) with logarithmic color ramping across all mappable ISO-3166 territories and direct click-to-filter polygon support.
   - **Title Explorer** exports any filtered, sorted slice via `buildCsvExport` (`src/lib/csv.ts`) using RFC 4180 quoting, UTF-8 BOM, and spreadsheet formula-injection neutralization (`=`, `+`, `-`, `@` prefixed cleanly).

---

## 4. Pin-to-Pin Quantitative Findings (Full 8,803-Title Catalogue)

### 4.1 Overview & Format Equilibrium
- **Total Deduplicated Titles:** `8,803` (`6,128` Movies / `69.6%`; `2,675` TV Shows / `30.4%`)
- **Movie-to-TV Ratio:** `2.29 : 1`
- **Territories Represented:** `122` distinct countries/territories (`7,972` titles carry at least one country; `831` omit country metadata; `1,314` are multi-country co-productions, or `16.5%` of country-tagged titles)
- **Genre Taxonomy:** `42` official Netflix catalogue shelves (`2.2` genres per title average; `77.1%` carry 2+ tags)
- **Feature Movie Duration:** Mean `99.6 min`, Median `98 min`, Interquartile Range `87–114 min`, overall span `3–312 min`
- **TV Series Longevity:** Mean `1.8` seasons, with `67%` listed at `1 Season` (reflecting both limited series and pre-renewal 2021 snapshots)

### 4.2 Content Analysis & Maturity Profile
- **Mature & Adult Tier (`TV-MA`, `R`, `NC-17`):** `4,006` titles (`45.5%` of catalogue; `2,860` Movies, `1,146` TV Shows)
- **Teens Tier (`TV-14`, `PG-13`):** `2,650` titles (`30.1%`; `1,917` Movies, `733` TV Shows)
- **Family & Kids Tier (`TV-PG`, `PG`, `TV-G`, `G`, `TV-Y7`, `TV-Y`, `TV-Y7-FV`):** `2,058` titles (`23.4%`; `1,269` Movies, `789` TV Shows)
- **Unrated & Unknown (`NR`, `UR`, `Unknown`):** `89` titles (`1.0%`)
- **Leading Individual Rating:** `TV-MA` (`3,204` titles), followed by `TV-14` (`2,160`) and `TV-PG` (`863`).

### 4.3 Genre Concentration & Co-Occurrence
- **Top 3 Genres Coverage:** `International Movies` (`2,749` titles, `31.2%`), `Dramas` (`2,425`), and `Comedies` (`1,672`). Combined without double-counting, those top three labels cover `4,335` unique titles (`49.2%` of the entire archive).
- **Top Co-Occurring Genre Pairings:** `Dramas × International Movies` (`1,481` titles, `16.8%`), followed by `Comedies × International Movies` (`802`), `Dramas × Independent Movies` (`588`), and `International TV Shows × TV Dramas` (`513`).
- **Structural Partition:** Netflix splits genre labels cleanly by format (`International Movies` is 100% Movies; `International TV Shows` and `TV Dramas` are 100% TV Shows), meaning format-level comparisons across genres must account for mutually exclusive shelf naming.

### 4.4 Geography & Cross-Border Co-Productions
- **Top 3 Producing Markets:** `United States` (`3,689` appearances, `41.9%`), `India` (`1,046` appearances, `11.9%`, `92.0%` movies), and `United Kingdom` (`806` appearances). Combined via set union, the top 3 territories link to `5,216` titles (`65.4%` of all `7,972` country-tagged titles).
- **Top Co-Production Corridors:** `United Kingdom <-> United States` (`279` titles), `Canada <-> United States` (`217` titles), `France <-> United States` (`125` titles), and `Germany <-> United States` (`88` titles). European territories exhibit substantially higher co-production shares than domestic-dominant markets such as India or South Korea.

### 4.5 Release History & Platform Acquisition Cadence
- **Peak Addition Year:** `2019` (`2,014` titles added, `29.3%` TV Shows), followed by `2020` (`1,879` added, `31.7%` TV Shows) and `2021` partial year through Sept 25 (`1,498` added, `33.7%` TV Shows).
- **Multi-Year Format Shift (2018–2021):** Following a high-volume film acquisition wave in `2018` (`1,647` additions, `25.0%` TV Shows), serialized programming climbed steadily in share for three consecutive years — reaching `29.3%` in `2019`, `31.7%` in `2020`, and `33.7%` (`505` of `1,498`) across the indexed `2021` window (compared with `32.0%` cumulative share across smaller pre-2018 cohorts).
- **Peak Original Release Year:** `2018` (`1,146` titles), with archive depth extending back to `1925` (*Pioneers: First Women Filmmakers** era titles).
- **Acquisition Freshness:** `6,397` of `8,793` dated additions (`72.8%`) entered Netflix within `0–4` years of their original release (`date_added` excludes `10` undated records).

---

## 5. Quality Assurance & Issues Resolved During Verification

Every change went through automated testing and live browser checks against the production Next.js server:

1. **Automated Test Suite (`npm test` via Vitest):**  
   `18 / 18` tests passing across `tests/analytics.test.ts` (11 unit tests covering anti-double-counting, edge cases, cohort matrices, and RFC 4180 CSV escaping), `tests/catalog-data.test.ts` (4 real-dataset integrity tests verifying 8,803 rows, Louis C.K. repairs, and 122 country mappings), and `tests/components.test.tsx` (3 UI component rendering tests).
2. **Production Typecheck & Build (`npm run typecheck`, `npm run build`):**  
   Zero TypeScript errors, zero ESLint warnings, 11 static/API routes generated cleanly.
3. **Bugs Identified & Fixed During Live Browser QA:**
   - **Chart Overflow on `/trends`:** The "Additions by Calendar Month" bar chart initially overflowed into the adjacent "Catalogue Depth by Era" table inside CSS Grid (`lg:grid-cols-12`); fixed by enforcing `min-w-0 overflow-hidden` on chart grid containers.
   - **Title Artwork False Matches & Repeated Stills:** Substring matching in `/api/artwork` initially matched *Shark Ganglands* for *Ganglands* (`s3`), an Adinkra symbol for *Sankofa* (`s8`), and *Deep Water* for *Deep* (`s440`). Tightened strict title matching, pre-cached verified local posters, added `referrerPolicy="no-referrer"`, and replaced repetitive fallback photography with `ArchivalMonographPlate`.
   - **Featured Poster Aspect Distortion:** `#S1` (*Dick Johnson Is Dead*) stretched vertically when sharing row height with adjacent cards; resolved using `sm:items-start sm:self-start` to enforce an exact `2:3` (`225 x 337.5 px`) poster container.
   - **Mobile Filter Bar Wrapping (`390px`):** Adjusted search wrapper classes (`w-full basis-full sm:basis-auto`) and shell `overflow-x-hidden` so mobile viewports stay strictly within `390px` (`0` horizontal scroll).

---

## 6. Important Methodological Limitations

- **Catalogue Metadata Only:** No viewing hours, completion rates, subscriber metrics, revenue, or production costs exist in the source dataset. Catalogue share cannot be interpreted as audience popularity or streaming demand.
- **Origin Country vs. Licensing Availability:** `country` reflects production origin rather than regional storefront availability.
- **2021 Snapshot Truncation:** Additions stop on **September 25, 2021**; lower 2021 counts reflect an incomplete Q4 alongside global production slowdowns, and correlation must not be framed as single-factor causation.
- **Missing Credits:** Missing `director` (`29.9%`), `cast` (`9.4%`), `country` (`9.4%`), and `date_added` (`10` records) reflect public feed gaps and are reported explicitly rather than dropped or fabricated.
