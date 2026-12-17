"use client";

import React from "react";

interface RadialGaugeProps {
  label: string;
  sublabel?: string;
  percentage: number;
  color: string;
  size?: number;
}

export function RadialGauge({
  label,
  sublabel,
  percentage,
  color,
  size = 86,
}: RadialGaugeProps) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-3.5 text-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#262136"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-sm font-semibold tabular-nums text-[#F3EFE8]">
            {Math.round(clamped)}%
          </span>
        </div>
      </div>

      <div className="mt-2.5 text-xs font-medium text-[#F3EFE8]">{label}</div>
      {sublabel ? (
        <div className="mt-0.5 font-mono text-[10px] tabular-nums text-[#898596]">
          {sublabel}
        </div>
      ) : null}
    </div>
  );
}
