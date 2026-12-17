"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Film,
  LayoutGrid,
  Table as TableIcon,
  Tv,
} from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";
import { buildCsvExport } from "@/lib/csv";
import { EmptySliceState } from "@/components/ui/EmptySliceState";
import { PageHeader } from "@/components/ui/PageHeader";
import { PosterTitleCard } from "@/components/ui/PosterTitleCard";

type SortField =
  | "dateAdded"
  | "releaseYear"
  | "title"
  | "duration"
  | "rating"
  | "type";

export default function TitleExplorerPage() {
  const { filteredTitles, setSelectedTitle } = useCatalog();
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [sortField, setSortField] = useState<SortField>("dateAdded");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [pageSize, setPageSize] = useState<number>(12);
  const [page, setPage] = useState<number>(1);
  const [exportNote, setExportNote] = useState<string | null>(null);

  // Reset pagination to page 1 when filtered set or sort changes
  useEffect(() => {
    setPage(1);
  }, [filteredTitles, sortField, sortDir, pageSize]);

  const sortedTitles = useMemo(() => {
    const copy = [...filteredTitles];
    const dir = sortDir === "asc" ? 1 : -1;

    copy.sort((a, b) => {
      switch (sortField) {
        case "dateAdded": {
          const da = a.dateAdded ?? "0000-00-00";
          const db = b.dateAdded ?? "0000-00-00";
          if (da !== db) return da.localeCompare(db) * dir;
          return (a.releaseYear - b.releaseYear) * dir;
        }
        case "releaseYear":
          return (a.releaseYear - b.releaseYear) * dir || a.title.localeCompare(b.title);
        case "title":
          return a.title.localeCompare(b.title) * dir;
        case "duration": {
          // Compare movies by minutes, shows by seasons * 60 approx or separate normalized order
          const va = a.durationMinutes ?? (a.seasons ?? 0) * 1000;
          const vb = b.durationMinutes ?? (b.seasons ?? 0) * 1000;
          return (va - vb) * dir;
        }
        case "rating":
          return a.rating.localeCompare(b.rating) * dir;
        case "type":
          return a.type.localeCompare(b.type) * dir || a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    return copy;
  }, [filteredTitles, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedTitles.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageItems = sortedTitles.slice(startIdx, startIdx + pageSize);

  const handleExportCsv = () => {
    const csvContent = "\uFEFF" + buildCsvExport(sortedTitles);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `screenvault-netflix-titles-${sortedTitles.length}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNote(
      `Exported ${sortedTitles.length.toLocaleString()} filtered titles to CSV.`
    );
    window.setTimeout(() => setExportNote(null), 4000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        chapter="CHAPTER 06"
        eyebrow="Title Explorer"
        title="Full Archive Index &"
        italicWord="Dossier Inspector"
        description="Search, sort, inspect, and export any subset of the 8,803 cleaned Netflix titles. Use the global filter bar above to slice by format, country, genre, rating, or release year."
        rightSlot={
          <button
            type="button"
            disabled={sortedTitles.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D7F36A]/50 bg-[#D7F36A] px-4 py-2.5 text-xs font-semibold text-[#171421] transition-colors hover:bg-[#CBE85E] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV ({sortedTitles.length.toLocaleString()})</span>
          </button>
        }
      />

      {exportNote ? (
        <div
          role="status"
          className="rounded-xl border border-[#D7F36A]/40 bg-[#D7F36A]/10 px-4 py-2.5 text-xs text-[#D7F36A]"
        >
          {exportNote}
        </div>
      ) : null}

      {sortedTitles.length === 0 ? (
        <EmptySliceState context="Title Explorer" />
      ) : (
        <>
          {/* Explorer Toolbar */}
          <div className="editorial-card flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex rounded-lg border border-[#F3EFE8]/10 bg-[#120F1B] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode("cards")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors ${
                    viewMode === "cards"
                      ? "bg-[#262136] font-medium text-[#D7F36A]"
                      : "text-[#898596] hover:text-[#F3EFE8]"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Poster Cards
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors ${
                    viewMode === "table"
                      ? "bg-[#262136] font-medium text-[#D7F36A]"
                      : "text-[#898596] hover:text-[#F3EFE8]"
                  }`}
                >
                  <TableIcon className="h-3.5 w-3.5" />
                  Archive Table
                </button>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="sort-field"
                  className="font-mono text-[10px] uppercase tracking-wider text-[#898596]"
                >
                  Sort
                </label>
                <select
                  id="sort-field"
                  value={sortField}
                  onChange={(e) => setSortField(e.target.value as SortField)}
                  className="rounded-lg border border-[#F3EFE8]/10 bg-[#171421] px-2.5 py-1.5 text-xs text-[#F3EFE8] focus:border-[#D7F36A] focus:outline-none"
                >
                  <option value="dateAdded">Date Added</option>
                  <option value="releaseYear">Release Year</option>
                  <option value="title">Title (A–Z)</option>
                  <option value="rating">Rating</option>
                  <option value="type">Format</option>
                  <option value="duration">Duration / Seasons</option>
                </select>

                <button
                  type="button"
                  onClick={() =>
                    setSortDir((d) => (d === "desc" ? "asc" : "desc"))
                  }
                  aria-label={`Sort direction: ${sortDir === "desc" ? "descending" : "ascending"}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#F3EFE8]/10 bg-[#171421] px-2.5 py-1.5 font-mono text-xs text-[#F3EFE8] hover:border-[#F3EFE8]/25"
                >
                  <ArrowDownUp className="h-3 w-3 text-[#B8A7E8]" />
                  {sortDir.toUpperCase()}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="page-size"
                  className="font-mono text-[10px] uppercase tracking-wider text-[#898596]"
                >
                  Per Page
                </label>
                <select
                  id="page-size"
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="rounded-lg border border-[#F3EFE8]/10 bg-[#171421] px-2 py-1 font-mono text-xs tabular-nums text-[#F3EFE8]"
                >
                  <option value={12}>12</option>
                  <option value={24}>24</option>
                  <option value={48}>48</option>
                </select>
              </div>

              <span className="font-mono tabular-nums text-[#898596]">
                {startIdx + 1}–{Math.min(startIdx + pageSize, sortedTitles.length)} of{" "}
                <strong className="text-[#F3EFE8]">
                  {sortedTitles.length.toLocaleString()}
                </strong>
              </span>
            </div>
          </div>

          {/* Cards or Table Content */}
          {viewMode === "cards" ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pageItems.map((title) => (
                <PosterTitleCard
                  key={title.showId}
                  title={title}
                  onSelect={setSelectedTitle}
                />
              ))}
            </div>
          ) : (
            <div className="editorial-card overflow-x-auto p-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#F3EFE8]/10 font-mono text-[10px] uppercase tracking-wider text-[#898596]">
                    <th className="py-2.5 pr-3">ID</th>
                    <th className="py-2.5 px-2">Title</th>
                    <th className="py-2.5 px-2">Type</th>
                    <th className="py-2.5 px-2">Release</th>
                    <th className="py-2.5 px-2">Added</th>
                    <th className="py-2.5 px-2">Rating</th>
                    <th className="py-2.5 px-2">Duration</th>
                    <th className="py-2.5 px-2">Primary Country</th>
                    <th className="py-2.5 pl-2">Genres</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EFE8]/10">
                  {pageItems.map((title) => (
                    <tr
                      key={title.showId}
                      onClick={() => setSelectedTitle(title)}
                      className="cursor-pointer transition-colors hover:bg-[#241F34]"
                    >
                      <td className="py-3 pr-3 font-mono text-[11px] text-[#898596]">
                        {title.showId}
                      </td>
                      <td className="py-3 px-2 font-medium text-[#F3EFE8]">
                        {title.title}
                      </td>
                      <td className="py-3 px-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                            title.type === "Movie"
                              ? "bg-[#D7F36A]/15 text-[#D7F36A]"
                              : "bg-[#B8A7E8]/15 text-[#B8A7E8]"
                          }`}
                        >
                          {title.type === "Movie" ? (
                            <Film className="h-2.5 w-2.5" />
                          ) : (
                            <Tv className="h-2.5 w-2.5" />
                          )}
                          {title.type}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-mono tabular-nums text-[#F3EFE8]">
                        {title.releaseYear}
                      </td>
                      <td className="py-3 px-2 font-mono tabular-nums text-[#898596]">
                        {title.dateAdded ?? "—"}
                      </td>
                      <td className="py-3 px-2 font-mono text-[#F3EFE8]">
                        {title.rating}
                      </td>
                      <td className="py-3 px-2 font-mono tabular-nums text-[#F3EFE8]/85">
                        {title.durationRaw}
                      </td>
                      <td className="py-3 px-2 text-[#898596]">
                        {title.primaryCountry}
                      </td>
                      <td className="py-3 pl-2 max-w-[220px] truncate text-[#898596]">
                        {title.genres.join(", ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F3EFE8]/10 pt-4 text-xs">
            <div className="font-mono text-[#898596]">
              Page{" "}
              <strong className="tabular-nums text-[#F3EFE8]">
                {safePage}
              </strong>{" "}
              of{" "}
              <strong className="tabular-nums text-[#F3EFE8]">
                {totalPages}
              </strong>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage(1)}
                className="rounded-lg border border-[#F3EFE8]/10 bg-[#1E1A2B] px-2.5 py-1.5 font-mono text-[11px] text-[#F3EFE8] disabled:opacity-40"
              >
                First
              </button>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                className="inline-flex items-center gap-1 rounded-lg border border-[#F3EFE8]/10 bg-[#1E1A2B] px-2.5 py-1.5 text-[#F3EFE8] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
                className="inline-flex items-center gap-1 rounded-lg border border-[#F3EFE8]/10 bg-[#1E1A2B] px-2.5 py-1.5 text-[#F3EFE8] disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage(totalPages)}
                className="rounded-lg border border-[#F3EFE8]/10 bg-[#1E1A2B] px-2.5 py-1.5 font-mono text-[11px] text-[#F3EFE8] disabled:opacity-40"
              >
                Last
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
