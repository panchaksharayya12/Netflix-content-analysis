"use client";

import React, { useMemo } from "react";
import { AlertTriangle, CheckCircle2, Compass, Database } from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";
import { generateInsightsReport } from "@/lib/analytics";
import { PageHeader } from "@/components/ui/PageHeader";

const ACCENT_BORDER = {
  lime: "border-t-[#D7F36A]",
  lavender: "border-t-[#B8A7E8]",
  coral: "border-t-[#FF786B]",
};

const ACCENT_VALUE = {
  lime: "text-[#D7F36A]",
  lavender: "text-[#B8A7E8]",
  coral: "text-[#FF786B]",
};

export default function InsightsStudioPage() {
  const { filteredTitles, meta } = useCatalog();

  const report = useMemo(
    () => generateInsightsReport(filteredTitles, meta),
    [filteredTitles, meta]
  );

  return (
    <div className="space-y-8">
      <PageHeader
        chapter="CHAPTER 07"
        eyebrow="Insights Studio"
        title="Calculated Findings &"
        italicWord="Analytical Cautions"
        description="Automated, dataset-derived synthesis reacting dynamically to your active filters — paired with transparent data hygiene accounting and strict non-causal framing."
      />

      {/* Methodological Guardrail Banner with Archival Cinema Still */}
      <section className="editorial-card overflow-hidden border-l-[3px] border-l-[#FF786B]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex items-start gap-3 p-6 lg:col-span-8">
            <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-[#FF786B]" />
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF786B]">
                Methodological Guardrail
              </span>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
                Scope Boundary: Catalogue Metadata vs. Audience Performance
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#F3EFE8]/85">
                Every figure in SCREENVAULT is computed exclusively from public Netflix title listings (through September 25, 2021). This dataset does <strong className="text-[#F3EFE8]">not</strong> contain streaming hours, completion rates, subscriber growth, production budgets, or revenue. Temporal patterns (such as 2020–2021 shifts) reflect observed catalogue counts rather than causal strategic proofs.
              </p>
            </div>
          </div>

          <div className="relative min-h-[160px] border-t border-[#F3EFE8]/10 bg-[#120F1B] lg:col-span-4 lg:border-l lg:border-t-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/cinema-reels.jpg"
              alt="Archival 35mm cinema reels and splicing equipment"
              className="h-full w-full object-cover opacity-80"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(30,26,43,0.75) 0%, rgba(18,15,27,0.2) 50%, rgba(18,15,27,0.6) 100%)",
              }}
            />
            <div className="absolute bottom-3 left-3 right-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F3EFE8]/80">
              ARCHIVAL AUDIT · 8,803 DEDUPLICATED RECORDS
            </div>
          </div>
        </div>
      </section>

      {/* Automatically Calculated Findings */}
      <section aria-label="Calculated analytical findings" className="space-y-4">
        <div className="flex items-baseline justify-between">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D7F36A]">
              Live Statistical Synthesis
            </span>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
              Key Findings ({filteredTitles.length.toLocaleString()} Active Titles)
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {report.insights.map((item) => (
            <article
              key={item.id}
              className={`editorial-card flex flex-col justify-between border-t-2 ${ACCENT_BORDER[item.accent]} p-6`}
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#898596]">
                    {item.category}
                  </span>
                  <div className="text-right">
                    <div
                      className={`font-display text-2xl font-semibold tabular-nums ${ACCENT_VALUE[item.accent]}`}
                    >
                      {item.metricValue}
                    </div>
                    <div className="max-w-[200px] font-mono text-[10px] text-[#898596]">
                      {item.metricLabel}
                    </div>
                  </div>
                </div>

                <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-[#F3EFE8]">
                  {item.headline}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#F3EFE8]/85">
                  {item.finding}
                </p>

                <div className="mt-4 rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-3.5 text-xs leading-relaxed text-[#F3EFE8]/80">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#B8A7E8]">
                    Analytical Interpretation:{" "}
                  </span>
                  {item.implication}
                </div>
              </div>

              <p className="mt-4 border-t border-[#F3EFE8]/10 pt-3 text-[11px] text-[#898596]">
                <strong className="font-medium text-[#F3EFE8]/80">Methodological caveat:</strong>{" "}
                {item.caveat}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Recommendations */}
      {report.recommendations.length > 0 ? (
        <section aria-label="Data-supported recommendations" className="space-y-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B8A7E8]">
              Actionable Takeaways
            </span>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
              Data-Supported Recommendations
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {report.recommendations.map((rec, index) => (
              <div
                key={rec.id}
                className="editorial-card flex items-start gap-3.5 p-5"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#D7F36A]/40 bg-[#D7F36A]/10 font-mono text-xs font-semibold text-[#D7F36A]">
                  0{index + 1}
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F3EFE8]">
                    {rec.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#898596]">
                    <strong className="text-[#F3EFE8]/85">Observed evidence:</strong>{" "}
                    {rec.evidence}
                  </p>
                  <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-[#F3EFE8]/90">
                    <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D7F36A]" />
                    <span>{rec.action}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Data Validation & Cleaning Audit Ledger */}
      {meta ? (
        <section className="editorial-card p-6">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#898596]">
            <Database className="h-3.5 w-3.5 text-[#D7F36A]" />
            <span>Pipeline Audit & Data Hygiene Ledger</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#F3EFE8]">
            Dataset Cleaning Summary
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-4">
              <div className="font-mono text-[10px] uppercase text-[#898596]">
                Raw → Deduplicated
              </div>
              <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F3EFE8]">
                {meta.rowCounts.rawRows.toLocaleString()} →{" "}
                <span className="text-[#D7F36A]">
                  {meta.rowCounts.cleanTitles.toLocaleString()}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#898596]">
                {meta.rowCounts.duplicatesRemoved} case/whitespace duplicate title entries resolved.
              </p>
            </div>

            <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-4">
              <div className="font-mono text-[10px] uppercase text-[#898596]">
                Column-Shift Repairs
              </div>
              <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#B8A7E8]">
                {meta.cleaningActions.repairedColumnShifts.length} titles
              </div>
              <p className="mt-1 text-[11px] text-[#898596]">
                Restored minute durations mistakenly stored in <code className="font-mono">rating</code> (s5542, s5795, s5814).
              </p>
            </div>

            <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-4">
              <div className="font-mono text-[10px] uppercase text-[#898596]">
                Empty Country Tokens
              </div>
              <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#FF786B]">
                {meta.cleaningActions.emptyCountryTokensRemoved} pruned
              </div>
              <p className="mt-1 text-[11px] text-[#898596]">
                Stripped blank tokens from leading/trailing commas across 122 clean countries.
              </p>
            </div>

            <div className="rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-4">
              <div className="font-mono text-[10px] uppercase text-[#898596]">
                Source Snapshot Window
              </div>
              <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#F3EFE8]">
                {meta.summary.dateAddedRange[0]} → {meta.summary.dateAddedRange[1]}
              </div>
              <p className="mt-1 text-[11px] text-[#898596]">
                Attribution: {meta.source.author} ({meta.source.license}).
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-[#898596]">
            <CheckCircle2 className="h-4 w-4 text-[#D7F36A]" />
            <span>
              Removed duplicate pairs retained the newest <code className="font-mono text-[#F3EFE8]">date_added</code> listing:{" "}
              {meta.cleaningActions.removedDuplicates
                .map((d) => `${d.keptTitle} (${d.droppedShowId} dropped)`)
                .join(" · ")}
            </span>
          </div>
        </section>
      ) : null}
    </div>
  );
}
