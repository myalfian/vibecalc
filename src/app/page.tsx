"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  ChevronRight,
  Clock,
  Command,
  Layers,
  Search,
  ShieldAlert,
} from "lucide-react";
import { CountingNumber } from "@animate-ui/react/primitives/texts/counting-number";
import { Shine } from "@animate-ui/react/primitives/effects/shine";
import { Tilt } from "@animate-ui/react/primitives/effects/tilt";
import { AnimatePresence, motion } from "motion/react";
import { TECHNICAL_ARTICLES } from "@/articles/data";
import {
  CALCULATOR_MODULES,
  CATEGORY_META,
  getCalculatorBySlug,
  searchCalculators,
} from "@/calculators/registry";
import {
  ENGINEERING_DISCLAIMER,
  type CalculatorCategory,
} from "@/calculators/types";
import { CalculatorTileIcon } from "@/components/CalculatorTileIcon";
import { useCommandPalette } from "@/components/CommandPalette";
import {
  defaultSpring,
  fadeUp,
  scaleIn,
  snappySpring,
  staggerContainer,
  viewportOnce,
} from "@/lib/motion";
import { getPinnedSlugs, getRecentSlugs } from "@/lib/storage";

const CATEGORIES: Array<{ key: CalculatorCategory | "all"; label: string }> = [
  { key: "all", label: "All" },
  { key: "civil", label: "Civil & RCC" },
  { key: "electrical", label: "Electrical" },
  { key: "mechanical", label: "Mechanical" },
  { key: "converters", label: "Converters" },
];

type QuickView = "all" | "favorites" | "recent" | "standards";

function HomeContent() {
  const searchParams = useSearchParams();
  const { openPalette } = useCommandPalette();
  const [selectedCategory, setSelectedCategory] = useState<
    CalculatorCategory | "all"
  >("all");
  const [quickView, setQuickView] = useState<QuickView>("all");
  const [filterQuery, setFilterQuery] = useState("");
  const [pinnedSlugs, setPinnedSlugs] = useState<string[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);

  useEffect(() => {
    setPinnedSlugs(getPinnedSlugs());
    setRecentSlugs(getRecentSlugs());
  }, []);

  useEffect(() => {
    const cat = searchParams.get("category");
    if (
      cat === "civil" ||
      cat === "electrical" ||
      cat === "mechanical" ||
      cat === "converters" ||
      cat === "all"
    ) {
      setSelectedCategory(cat);
    }
    const view = searchParams.get("view");
    if (view === "favorites" || view === "recent" || view === "standards") {
      setQuickView(view);
    }
  }, [searchParams]);

  const filteredCalculators = useMemo(() => {
    let list = searchCalculators(filterQuery, selectedCategory);
    if (quickView === "favorites") {
      const set = new Set(pinnedSlugs);
      list = list.filter((m) => set.has(m.slug));
    } else if (quickView === "recent") {
      const order = new Map(recentSlugs.map((s, idx) => [s, idx]));
      list = list
        .filter((m) => order.has(m.slug))
        .sort((a, b) => (order.get(a.slug) ?? 99) - (order.get(b.slug) ?? 99));
    }
    return list;
  }, [filterQuery, selectedCategory, quickView, pinnedSlugs, recentSlugs]);

  const recentModules = useMemo(
    () =>
      recentSlugs
        .map((s) => getCalculatorBySlug(s))
        .filter((m): m is NonNullable<typeof m> => Boolean(m))
        .slice(0, 4),
    [recentSlugs]
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* CivilMath × CivilCalc Pro Header & Pill Search */}
      <motion.section
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-4"
      >
        <motion.div
          variants={fadeUp}
          className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-vc-emerald">
              Engineering Toolkit · SI ↔ Imperial
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-vc-cyan sm:text-3xl">
              Field Calculators
            </h1>
          </div>
          <div className="hidden items-center gap-2 text-xs text-vc-muted sm:flex">
            <span className="rounded-full border border-vc-border bg-vc-surface px-3 py-1 font-medium text-vc-text">
              <CountingNumber
                number={CALCULATOR_MODULES.length}
                className="font-mono font-semibold text-vc-cyan tabular-nums"
              />{" "}
              Modules Ready
            </span>
            <motion.button
              type="button"
              onClick={openPalette}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={snappySpring}
              className="inline-flex items-center gap-1.5 rounded-full border border-vc-border bg-vc-surface px-3 py-1 font-medium text-vc-cyan transition-colors hover:border-vc-cyan"
            >
              <Command className="h-3 w-3" />K Quick Jump
            </motion.button>
          </div>
        </motion.div>

        {/* App-style Rounded Pill Search Input */}
        <motion.div variants={fadeUp} className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-vc-muted" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Search calculators, formulas, ACI / Eurocode / QS..."
            className="w-full rounded-full border border-vc-border bg-[#EAECE8] py-3 pl-11 pr-4 text-sm text-vc-text placeholder-vc-muted outline-none transition-colors focus:border-vc-cyan focus:bg-vc-surface"
          />
        </motion.div>

        {/* Horizontal Category Pills with sliding layoutId indicator */}
        <motion.div
          variants={fadeUp}
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <motion.button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                whileTap={{ scale: 0.96 }}
                transition={snappySpring}
                className={`relative shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "text-white"
                    : "bg-[#EAECE8] text-vc-text hover:bg-[#DFE3DD]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="category-pill"
                    transition={snappySpring}
                    className="absolute inset-0 z-0 rounded-full bg-vc-cyan shadow-sm"
                  />
                )}
                <span className="relative z-10">{cat.label}</span>
              </motion.button>
            );
          })}
          <motion.div
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={snappySpring}
            className="ml-auto shrink-0"
          >
            <Link
              href="/calc/pad-footing"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-vc-mint text-vc-cyan"
              title="Open Structural Studio"
            >
              <ChevronRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </motion.div>

        {/* Quick Filter Chips (Favorites / Recently Viewed / Libraries) */}
        <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={snappySpring}
            onClick={() =>
              setQuickView((v) => (v === "favorites" ? "all" : "favorites"))
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              quickView === "favorites"
                ? "border-vc-cyan bg-vc-mint text-vc-cyan"
                : "border-vc-border bg-vc-surface text-vc-text hover:border-vc-cyan/40"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5 text-vc-cyan" />
            <span>Favorites</span>
            {pinnedSlugs.length > 0 && (
              <span className="rounded-full bg-vc-bg px-1.5 text-[10px] font-semibold text-vc-cyan">
                {pinnedSlugs.length}
              </span>
            )}
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={snappySpring}
            onClick={() =>
              setQuickView((v) => (v === "recent" ? "all" : "recent"))
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              quickView === "recent"
                ? "border-vc-cyan bg-vc-mint text-vc-cyan"
                : "border-vc-border bg-vc-surface text-vc-text hover:border-vc-cyan/40"
            }`}
          >
            <Clock className="h-3.5 w-3.5 text-vc-emerald" />
            <span>Recently viewed</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={snappySpring}
            onClick={() =>
              setQuickView((v) => (v === "standards" ? "all" : "standards"))
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              quickView === "standards"
                ? "border-vc-cyan bg-vc-mint text-vc-cyan"
                : "border-vc-border bg-vc-surface text-vc-text hover:border-vc-cyan/40"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 text-vc-cyan" />
            <span>Libraries</span>
          </motion.button>
        </motion.div>
      </motion.section>

      {/* Standards Library Strip when "Libraries" chip is active */}
      <AnimatePresence>
        {quickView === "standards" && (
          <motion.section
            key="standards-strip"
            variants={fadeUp}
            initial="initial"
            animate="animate"
            exit="exit"
            className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm"
          >
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-vc-cyan">
              Supported Engineering Codes &amp; Reference Libraries
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-vc-muted">
              {[
                "ACI 318-19 (Concrete)",
                "Eurocode 2 & 7",
                "AISC 360 / Roark",
                "Terzaghi & Rankine",
                "Manning & Rational Method",
                "NEC / IEC Voltage Drop",
                "ASME / Darcy-Weisbach",
                "QS SMM7 / ASTM",
              ].map((std) => (
                <span
                  key={std}
                  className="rounded-lg border border-vc-border bg-vc-bg px-2.5 py-1 font-medium text-vc-text"
                >
                  {std}
                </span>
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* App-Style Isometric Card Grid */}
      <section className="space-y-4">
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          <AnimatePresence mode="popLayout">
            {filteredCalculators.map((calc, idx) => {
              const meta = CATEGORY_META[calc.category];
              return (
                <motion.div
                  key={calc.slug}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: {
                      ...defaultSpring,
                      delay: Math.min(idx * 0.015, 0.15),
                    },
                  }}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.11 } }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  transition={snappySpring}
                >
                  <Tilt maxTilt={5} perspective={900} className="h-full">
                    <Shine
                      enableOnHover
                      opacity={0.18}
                      color="#10B981"
                      className="h-full rounded-2xl"
                    >
                      <Link
                        href={`/calc/${calc.slug}`}
                        className="group relative flex h-full flex-col items-center justify-between rounded-2xl border border-vc-border bg-vc-surface p-3.5 text-center shadow-[0_1px_3px_rgba(15,23,42,0.05)] transition-shadow duration-150 hover:border-vc-cyan/60 hover:shadow-md"
                      >
                    {/* Top-right emerald badge matching app screenshot */}
                    <div className="flex w-full items-center justify-between">
                      <span className="truncate text-[9px] font-semibold uppercase tracking-wider text-vc-muted">
                        {meta.label.split(" ")[0]}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-vc-mint px-2 py-0.5 text-[10px] font-bold text-vc-cyan">
                        <Layers className="h-2.5 w-2.5" />
                        {calc.fields.length}
                      </span>
                    </div>

                    {/* Isometric / Technical Illustration */}
                    <div className="my-2 flex items-center justify-center">
                      <CalculatorTileIcon slug={calc.slug} category={calc.category} />
                    </div>

                    {/* Title & Standard */}
                    <div className="w-full space-y-0.5">
                      <h2 className="line-clamp-2 text-xs font-semibold leading-snug text-vc-text group-hover:text-vc-cyan sm:text-[13px]">
                        {calc.shortTitle}
                      </h2>
                      <p className="truncate font-mono text-[10px] text-vc-muted">
                        {calc.standards[0]}
                      </p>
                    </div>
                      </Link>
                    </Shine>
                  </Tilt>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {filteredCalculators.length === 0 && (
            <motion.div
              key="empty-state"
              variants={scaleIn}
              initial="initial"
              animate="animate"
              exit="exit"
              className="rounded-2xl border border-vc-border bg-vc-surface py-12 text-center text-sm text-vc-muted"
            >
              No calculators match this filter.{" "}
              <button
                type="button"
                onClick={() => {
                  setFilterQuery("");
                  setSelectedCategory("all");
                  setQuickView("all");
                }}
                className="font-semibold text-vc-cyan underline"
              >
                Reset filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* CivilMath-style Recent Calculations Strip */}
      {recentModules.length > 0 && (
        <motion.section
          variants={fadeUp}
          initial="initial"
          whileInView="animate"
          viewport={viewportOnce}
          className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-vc-muted">
              <Clock className="h-3.5 w-3.5 text-vc-emerald" />
              Recent Calculations
            </span>
            <span className="text-[11px] text-vc-muted">Jump back in</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {recentModules.map((m) => (
              <motion.div
                key={m.slug}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                transition={snappySpring}
              >
                <Link
                  href={`/calc/${m.slug}`}
                  className="flex items-center justify-between rounded-xl border border-vc-border bg-vc-bg px-3 py-2 text-xs font-medium text-vc-text transition-colors hover:border-vc-cyan/50 hover:text-vc-cyan"
                >
                  <span className="truncate">{m.shortTitle}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-vc-muted" />
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.section>
      )}

      {/* Engineering Papers & Realistic Posters Showcase */}
      <motion.section
        variants={fadeUp}
        initial="initial"
        whileInView="animate"
        viewport={viewportOnce}
        className="space-y-3 rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-vc-cyan">
            <BookOpen className="h-3.5 w-3.5 text-vc-emerald" />
            Field Handbook &amp; Visual Posters
          </span>
          <Link
            href="/guides"
            className="inline-flex items-center gap-1 text-xs font-semibold text-vc-cyan hover:text-vc-emerald"
          >
            Browse all {TECHNICAL_ARTICLES.length}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {TECHNICAL_ARTICLES.map((art) => (
            <Link
              key={art.slug}
              href={`/guides/${art.slug}`}
              className="group overflow-hidden rounded-xl border border-vc-border bg-vc-bg transition-colors hover:border-vc-cyan/60"
            >
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-vc-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={art.posterPath}
                  alt={art.posterAlt}
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="p-2">
                <div className="line-clamp-2 text-[11px] font-semibold leading-tight text-vc-text group-hover:text-vc-cyan">
                  {art.title}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* CivilMath-style Engineering Notice & Architecture Footer */}
      <motion.footer
        variants={fadeUp}
        initial="initial"
        whileInView="animate"
        viewport={viewportOnce}
        className="space-y-4 border-t border-vc-border pt-6"
      >
        <div className="rounded-2xl border border-vc-amber/30 bg-amber-50/80 px-4 py-3 text-xs text-slate-700">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-vc-amber" />
            <p className="leading-relaxed">{ENGINEERING_DISCLAIMER}</p>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-2 pb-2 text-[11px] text-vc-muted sm:flex-row">
          <span>
            <strong className="text-vc-cyan">VibeCalc</strong> · Deterministic
            4-Stage Engineering Pipeline
          </span>
          <span>SI (Metric) ↔ Imperial · Transparent Formulas &amp; SVG Diagrams</span>
        </div>
      </motion.footer>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-vc-muted">
          Loading calculators...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
