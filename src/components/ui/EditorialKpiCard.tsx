"use client";

import React from "react";
import { AnimatedCounter } from "./AnimatedCounter";

type AccentVariant = "lime" | "lavender" | "coral" | "neutral";

interface EditorialKpiCardProps {
  indexLabel: string;
  label: string;
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  footnote: string;
  accent?: AccentVariant;
  badge?: string;
}

const ACCENT_TOP_BAR: Record<AccentVariant, string> = {
  lime: "bg-[#D7F36A]",
  lavender: "bg-[#B8A7E8]",
  coral: "bg-[#FF786B]",
  neutral: "bg-[#F3EFE8]/40",
};

const ACCENT_TEXT: Record<AccentVariant, string> = {
  lime: "text-[#D7F36A]",
  lavender: "text-[#B8A7E8]",
  coral: "text-[#FF786B]",
  neutral: "text-[#F3EFE8]",
};

export function EditorialKpiCard({
  indexLabel,
  label,
  value,
  decimals = 0,
  suffix = "",
  prefix = "",
  footnote,
  accent = "lime",
  badge,
}: EditorialKpiCardProps) {
  return (
    <article className="editorial-card relative overflow-hidden p-5 transition-colors hover:border-[#F3EFE8]/20">
      <div className={`absolute inset-x-0 top-0 h-[2px] ${ACCENT_TOP_BAR[accent]}`} />
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#898596]">
          {indexLabel}
        </span>
        {badge ? (
          <span
            className={`rounded-full border border-[#F3EFE8]/10 bg-[#171421] px-2.5 py-0.5 font-mono text-[10px] tracking-wider ${ACCENT_TEXT[accent]}`}
          >
            {badge}
          </span>
        ) : null}
      </div>

      <h3 className="mt-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#898596]">
        {label}
      </h3>

      <div className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#F3EFE8] sm:text-[2.15rem]">
        <AnimatedCounter
          value={value}
          decimals={decimals}
          suffix={suffix}
          prefix={prefix}
        />
      </div>

      <p className="mt-2.5 border-t border-[#F3EFE8]/10 pt-2.5 text-xs leading-relaxed text-[#898596]">
        {footnote}
      </p>
    </article>
  );
}
