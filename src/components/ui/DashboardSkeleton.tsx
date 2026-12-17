"use client";

import React from "react";

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading catalog analytics">
      <div className="space-y-2">
        <div className="h-3 w-32 rounded bg-[#262136]" />
        <div className="h-9 w-72 rounded bg-[#262136]" />
        <div className="h-4 w-96 max-w-full rounded bg-[#262136]/70" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-36 rounded-[14px] border border-[#F3EFE8]/10 bg-[#1E1A2B] p-5"
          >
            <div className="h-3 w-24 rounded bg-[#262136]" />
            <div className="mt-4 h-8 w-28 rounded bg-[#262136]" />
            <div className="mt-5 h-3 w-44 rounded bg-[#262136]/70" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="h-80 rounded-[14px] border border-[#F3EFE8]/10 bg-[#1E1A2B] p-5 lg:col-span-7" />
        <div className="h-80 rounded-[14px] border border-[#F3EFE8]/10 bg-[#1E1A2B] p-5 lg:col-span-5" />
      </div>
    </div>
  );
}
