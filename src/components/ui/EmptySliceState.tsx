"use client";

import React from "react";
import { RotateCcw, SearchX } from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";

export function EmptySliceState({ context = "this view" }: { context?: string }) {
  const { resetFilters } = useCatalog();

  return (
    <div className="editorial-card flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#FF786B]/30 bg-[#FF786B]/10 text-[#FF786B]">
        <SearchX className="h-5 w-5" />
      </div>
      <h2 className="mt-4 font-display text-2xl font-semibold text-[#F3EFE8]">
        No titles match the active slice
      </h2>
      <p className="mt-2 max-w-md text-sm text-[#898596]">
        The current combination of format, country, genre, rating, or release year filters returned zero catalogue records for {context}.
      </p>
      <button
        type="button"
        onClick={resetFilters}
        className="mt-5 inline-flex items-center gap-2 rounded-lg border border-[#D7F36A]/50 bg-[#D7F36A]/15 px-4 py-2 text-xs font-medium text-[#D7F36A] transition-colors hover:bg-[#D7F36A]/25"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset all filters
      </button>
    </div>
  );
}
