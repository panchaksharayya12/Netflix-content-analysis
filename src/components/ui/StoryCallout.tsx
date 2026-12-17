"use client";

import React from "react";
import { Sparkles } from "lucide-react";

interface StoryCalloutProps {
  kicker?: string;
  headline: string;
  body: string;
  note?: string;
  accent?: "lime" | "lavender" | "coral";
}

const ACCENT_BORDER = {
  lime: "border-l-[#D7F36A]",
  lavender: "border-l-[#B8A7E8]",
  coral: "border-l-[#FF786B]",
};

const ACCENT_ICON = {
  lime: "text-[#D7F36A]",
  lavender: "text-[#B8A7E8]",
  coral: "text-[#FF786B]",
};

export function StoryCallout({
  kicker = "Analytical Reading",
  headline,
  body,
  note,
  accent = "lime",
}: StoryCalloutProps) {
  return (
    <aside
      className={`editorial-card border-l-[3px] ${ACCENT_BORDER[accent]} p-5`}
    >
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#898596]">
        <Sparkles className={`h-3.5 w-3.5 ${ACCENT_ICON[accent]}`} />
        <span>{kicker}</span>
      </div>
      <h3 className="mt-2 font-display text-xl font-semibold text-[#F3EFE8]">
        {headline}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-[#F3EFE8]/85">{body}</p>
      {note ? (
        <p className="mt-2.5 border-t border-[#F3EFE8]/10 pt-2 text-xs text-[#898596]">
          {note}
        </p>
      ) : null}
    </aside>
  );
}
