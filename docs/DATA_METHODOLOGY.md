# SCREENVAULT — Data Methodology & Audit Notes

## 1. Source Dataset & Attribution

- **Title:** Netflix Movies and TV Shows
- **Author:** Shivam Bansal (Kaggle)
- **License:** CC0: Public Domain
- **Raw file:** `data/raw/netflix_titles.csv`
- **Coverage:** 8,807 raw catalogue records snapshot through **September 25, 2021** (`2008-01-01` to `2021-09-25`), covering release years **1925–2021**.

## 2. Cleaning & Validation Pipeline (`scripts/prepare_data.py`)

Every transformation is deterministic and recorded in `data/processed/data_quality_report.json`:

1. **Schema Verification:** Verifies exact presence of the 12 source columns (`show_id`, `type`, `title`, `director`, `cast`, `country`, `date_added`, `release_year`, `rating`, `duration`, `listed_in`, `description`).
2. **Column-Shift Repair (3 records):** In the canonical Kaggle CSV, three stand-up specials (`s5542` *Louis C.K. 2017*, `s5795` *Louis C.K.: Hilarious*, `s5814` *Louis C.K.: Live at the Comedy Store*) placed runtime (`74 min`, `84 min`, `66 min`) inside the `rating` column and left `duration` empty. The pipeline restores those minute values to `duration` and sets `rating` to `"Unknown"`.
3. **Unicode & Whitespace Normalization:** Applies NFKC normalization and collapses irregular whitespace (notably non-breaking spaces such as `\xa0` on duplicate entry `s6530` *Consequences*).
4. **Deduplication (4 records removed):** Grouping by normalized `(title, type, release_year)` identifies four duplicate title pairs differing only in letter casing or trailing non-breaking space:
   - *Love in a Puff* (`s160` retained over `s7346`)
   - *Esperando la carroza* (`s304` retained over `s6706`)
   - *Sin senos sí hay paraíso* (`s1271` retained over `s8023`)
   - *Consequences* (`s3372` retained over `s6530`)
   - Resulting clean dataset: **8,803 unique titles** (**6,128 Movies**, **2,675 TV Shows**).
5. **Multi-Value Tokenization:** Splits `country`, `listed_in` (genres), `director`, and `cast` on commas, strips whitespace, removes 7 empty country tokens produced by leading/trailing commas, and deduplicates tokens within each title.
6. **Date & Duration Parsing:** Parses `date_added` into ISO `YYYY-MM-DD`, `addedYear`, and `addedMonth` (leaving 10 missing values explicitly `null`). Parses Movie durations into integer minutes (`mean = 99.56 min`) and TV Show durations into integer season counts.

## 3. Double-Counting Prevention

- **Distinct Title Metrics & Filters:** All KPI totals (`Total Titles`, `Movies`, `TV Shows`, `Average Movie Duration`, `Rating Distribution`, `Release Trends`) evaluate each `showId` at most once. Multi-select filters (`Countries`, `Genres`, `Ratings`) use set intersection so a co-production like *United States, United Kingdom* is counted once when both countries are selected.
- **Multi-Tag Credit Accounting:** In **Genre Intelligence** and **Global Content Map**, a title with multiple countries or genres contributes 1 credit to each associated tag while explicitly reporting `totalGenreCredits` / `totalCountryCredits` alongside distinct title totals and co-production shares. Macro-region totals deduplicate titles via `Set<showId>`.

## 4. Analytical Limitations

1. **Catalogue Metadata Only:** The dataset contains no viewership hours, completion rates, active subscribers, licensing fees, or revenue.
2. **Regional Storefront Availability:** `country` indicates production origin(s), not which regional Netflix storefronts carry the title.
3. **Snapshot Truncation:** `date_added` ends on **September 25, 2021** — lower 2021 totals reflect an incomplete calendar year alongside pandemic-era production delays rather than a confirmed strategic pullback.
4. **Missing Credits:** Director metadata is missing on 2,633 clean titles (predominantly TV Shows), cast on 825, and country on 831; missing values are preserved honestly rather than imputed or dropped.
