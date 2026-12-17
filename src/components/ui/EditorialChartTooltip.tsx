"use client";

import React from "react";

interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
}

interface EditorialChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string | number;
  labelFormatter?: (label: string | number) => string;
  valueFormatter?: (value: number | string, name?: string) => string;
}

export function EditorialChartTooltip({
  active,
  payload,
  label,
  labelFormatter,
  valueFormatter,
}: EditorialChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const formattedLabel = labelFormatter && label !== undefined ? labelFormatter(label) : label;

  return (
    <div className="min-w-[168px] rounded-xl border border-[#F3EFE8]/15 bg-[#120F1B]/95 px-3.5 py-2.5 shadow-card">
      {formattedLabel !== undefined ? (
        <div className="mb-1.5 border-b border-[#F3EFE8]/10 pb-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F3EFE8]">
          {formattedLabel}
        </div>
      ) : null}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const val = entry.value ?? 0;
          const displayVal = valueFormatter
            ? valueFormatter(val, entry.name)
            : typeof val === "number"
              ? val.toLocaleString("en-US")
              : val;
          return (
            <div
              key={`${entry.dataKey ?? entry.name ?? idx}`}
              className="flex items-center justify-between gap-4 text-xs"
            >
              <span className="flex items-center gap-2 text-[#898596]">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color || "#D7F36A" }}
                />
                <span className="truncate max-w-[150px]">{entry.name}</span>
              </span>
              <span className="font-mono font-medium tabular-nums text-[#F3EFE8]">
                {displayVal}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
