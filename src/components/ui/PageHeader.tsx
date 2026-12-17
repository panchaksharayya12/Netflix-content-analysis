"use client";

import React from "react";

interface PageHeaderProps {
  chapter: string;
  eyebrow: string;
  title: string;
  italicWord?: string;
  description: string;
  rightSlot?: React.ReactNode;
}

export function PageHeader({
  chapter,
  eyebrow,
  title,
  italicWord,
  description,
  rightSlot,
}: PageHeaderProps) {
  return (
    <header className="mb-7 flex flex-col justify-between gap-4 border-b border-[#F3EFE8]/10 pb-6 md:flex-row md:items-end">
      <div className="max-w-3xl">
        <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#898596]">
          <span className="text-[#D7F36A]">{chapter}</span>
          <span aria-hidden="true">/</span>
          <span>{eyebrow}</span>
        </div>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F3EFE8] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
          {title}{" "}
          {italicWord ? (
            <span className="italic font-normal text-[#B8A7E8]">{italicWord}</span>
          ) : null}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#898596] sm:text-[15px]">
          {description}
        </p>
      </div>
      {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
    </header>
  );
}
