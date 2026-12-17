"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Aperture,
  BarChart3,
  CalendarRange,
  Compass,
  Globe2,
  Layers,
  Menu,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";
import { DashboardSkeleton } from "@/components/ui/DashboardSkeleton";
import { TitleDossierModal } from "@/components/ui/TitleDossierModal";
import { GlobalFilterBar } from "./GlobalFilterBar";

interface NavItem {
  chapter: string;
  href: string;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    chapter: "01",
    href: "/",
    label: "Cinematic Overview",
    subtitle: "Catalogue pulse & key figures",
    icon: Compass,
  },
  {
    chapter: "02",
    href: "/content",
    label: "Content Analysis",
    subtitle: "Formats, ratings & runtime depth",
    icon: BarChart3,
  },
  {
    chapter: "03",
    href: "/genres",
    label: "Genre Intelligence",
    subtitle: "Taxonomy & trend trajectories",
    icon: Layers,
  },
  {
    chapter: "04",
    href: "/geography",
    label: "Global Content Map",
    subtitle: "122-territory production atlas",
    icon: Globe2,
  },
  {
    chapter: "05",
    href: "/trends",
    label: "Release & Catalogue",
    subtitle: "Decades, additions & cadence",
    icon: CalendarRange,
  },
  {
    chapter: "06",
    href: "/explorer",
    label: "Title Explorer",
    subtitle: "Full archive index & CSV export",
    icon: Search,
  },
  {
    chapter: "07",
    href: "/insights",
    label: "Insights Studio",
    subtitle: "Calculated findings & cautions",
    icon: Sparkles,
  },
];

export function EditorialShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {
    isLoading,
    error,
    meta,
    filteredTitles,
    allTitles,
    selectedTitle,
    setSelectedTitle,
  } = useCatalog();

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Dashboard sections" className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const isActive =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`group flex items-start gap-3 rounded-xl border px-3 py-2.5 transition-all ${
              isActive
                ? "border-[#D7F36A]/45 bg-[#241F34] text-[#F3EFE8]"
                : "border-transparent text-[#898596] hover:border-[#F3EFE8]/10 hover:bg-[#1E1A2B] hover:text-[#F3EFE8]"
            }`}
          >
            <span
              className={`mt-0.5 font-mono text-[10px] tracking-wider ${
                isActive ? "text-[#D7F36A]" : "text-[#898596]"
              }`}
            >
              {item.chapter}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-medium">{item.label}</span>
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isActive
                      ? "text-[#D7F36A]"
                      : "text-[#898596] group-hover:text-[#F3EFE8]"
                  }`}
                />
              </div>
              <p className="mt-0.5 truncate text-[11px] text-[#898596]">
                {item.subtitle}
              </p>
            </div>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#171421] text-[#F3EFE8] lg:flex">
      {/* Desktop Left Editorial Rail */}
      <aside className="hidden lg:flex lg:w-[272px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-[#F3EFE8]/10 lg:bg-[#120F1B] lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:p-5">
        <div>
          <Link href="/" className="group block border-b border-[#F3EFE8]/10 pb-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D7F36A]/40 bg-[#1E1A2B] text-[#D7F36A]">
                <Aperture className="h-5 w-5" />
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D7F36A]">
                  SCREENVAULT
                </div>
                <div className="font-display text-lg font-semibold leading-tight text-[#F3EFE8]">
                  Archive Dossier
                </div>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#898596]">
              Netflix Catalogue Metadata Intelligence — curated festival-grade editorial analytics.
            </p>
          </Link>

          <div className="mt-5">
            <div className="mb-2.5 px-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#898596]">
              Chapters
            </div>
            {renderNavLinks()}
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-[#F3EFE8]/10 bg-[#171421] p-3.5 text-xs">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#898596]">
            <span>Active Records</span>
            <span className="text-[#D7F36A] tabular-nums">
              {isLoading ? "—" : filteredTitles.length.toLocaleString()}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#262136]">
            <div
              className="h-full rounded-full bg-[#D7F36A] transition-all duration-300"
              style={{
                width:
                  allTitles.length > 0
                    ? `${Math.max(2, (filteredTitles.length / allTitles.length) * 100)}%`
                    : "0%",
              }}
            />
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-[#898596]">
            Source:{" "}
            <span className="text-[#F3EFE8]/85">
              {meta?.source.author ?? "Shivam Bansal (Kaggle)"}
            </span>
            <br />
            Snapshot up to Sep 2021 · Metadata only (no viewing hours).
          </p>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b border-[#F3EFE8]/10 bg-[#120F1B] px-4 py-3 lg:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D7F36A]/40 bg-[#1E1A2B] text-[#D7F36A]">
            <Aperture className="h-4 w-4" />
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D7F36A]">
              SCREENVAULT
            </div>
            <div className="font-display text-sm font-semibold text-[#F3EFE8]">
              Netflix Content Analysis
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="rounded-lg border border-[#F3EFE8]/15 bg-[#1E1A2B] p-2 text-[#F3EFE8]"
        >
          {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="border-b border-[#F3EFE8]/10 bg-[#120F1B] px-4 py-4 lg:hidden"
          >
            {renderNavLinks(() => setMobileMenuOpen(false))}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <GlobalFilterBar />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {error ? (
            <div className="editorial-card border-[#FF786B]/40 p-6 text-sm text-[#FF786B]">
              <h2 className="font-display text-xl font-semibold text-[#F3EFE8]">
                Unable to load catalogue archive
              </h2>
              <p className="mt-2">{error}</p>
            </div>
          ) : isLoading ? (
            <DashboardSkeleton />
          ) : (
            <motion.div
              key={pathname}
              initial={prefersReducedMotion ? false : { opacity: 0.9, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          )}
        </main>

        <footer className="border-t border-[#F3EFE8]/10 bg-[#120F1B]/60 px-4 py-4 text-xs text-[#898596] sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <span className="font-mono text-[#D7F36A]">SCREENVAULT</span> · Netflix Content Analysis Dashboard ·{" "}
              <span className="tabular-nums">
                {meta ? `${meta.rowCounts.cleanTitles.toLocaleString()} deduplicated titles` : "8,803 titles"}
              </span>
            </div>
            <div>
              Catalogue metadata only (Kaggle CC0 · through Sept 25, 2021). Not official viewing hours or revenue.
            </div>
          </div>
        </footer>
      </div>

      <TitleDossierModal
        title={selectedTitle}
        onClose={() => setSelectedTitle(null)}
      />
    </div>
  );
}
