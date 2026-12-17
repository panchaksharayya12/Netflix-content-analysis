import type { TitleRecord } from "./types";

const CSV_HEADERS = [
  "show_id",
  "type",
  "title",
  "director",
  "cast",
  "country",
  "date_added",
  "release_year",
  "rating",
  "duration",
  "listed_in",
  "description",
] as const;

export function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  // Neutralize spreadsheet formula triggers when exporting arbitrary text cells
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildCsvExport(titles: TitleRecord[]): string {
  const lines: string[] = [CSV_HEADERS.join(",")];

  for (const t of titles) {
    const row = [
      t.showId,
      t.type,
      t.title,
      t.directors.join(", "),
      t.cast.join(", "),
      t.countries.join(", "),
      t.dateAdded ?? "",
      t.releaseYear,
      t.rating,
      t.durationRaw,
      t.genres.join(", "),
      t.description,
    ].map(escapeCsvCell);

    lines.push(row.join(","));
  }

  return lines.join("\r\n");
}
