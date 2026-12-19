"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, FileText, Sparkles } from "lucide-react";
import { Shine } from "@animate-ui/react/primitives/effects/shine";
import { Tilt } from "@animate-ui/react/primitives/effects/tilt";
import { motion } from "motion/react";
import { TECHNICAL_ARTICLES, type TechnicalArticle } from "@/articles/data";
import { defaultSpring, fadeUp, snappySpring, staggerContainer } from "@/lib/motion";

const ARTICLE_CATEGORIES: Array<TechnicalArticle["category"] | "All"> = [
  "All",
  "Industrial Engineering",
  "Engineering & Maintenance",
  "PLC & Automation",
  "Mechanical & CAD",
  "Mechatronics & Systems",
  "AI & Productivity",
  "Applied Science",
  "Pumps & Piping",
  "HVAC & Refrigeration",
  "Fire Protection",
  "Electrical & Controls",
  "Business & Tutorials",
];

function formatIssueNumber(index: number): string {
  return `NO. ${String(index + 1).padStart(2, "0")}`;
}

export default function GuidesPage() {
  const [selectedCat, setSelectedCat] = useState<
    TechnicalArticle["category"] | "All"
  >("All");

  const coverStory = useMemo(() => {
    return (
      TECHNICAL_ARTICLES.find(
        (a) => a.slug === "buku-saku-teknik-industri-modul-komprehensif"
      ) ?? TECHNICAL_ARTICLES[0]
    );
  }, []);

  const filtered = useMemo(() => {
    if (selectedCat === "All" && coverStory) {
      return TECHNICAL_ARTICLES.filter((a) => a.slug !== coverStory.slug);
    }
    if (selectedCat === "All") return TECHNICAL_ARTICLES;
    return TECHNICAL_ARTICLES.filter((a) => a.category === selectedCat);
  }, [selectedCat, coverStory]);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6">
      {/* Magazine / Tabloid Masthead */}
      <motion.section
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-5"
      >
        <motion.div
          variants={fadeUp}
          className="border-y-2 border-vc-text/80 py-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-vc-text">
            <span>VIBECALC TECHNICAL REVIEW · VOL. 1 · EDITION 2026</span>
            <span className="text-vc-cyan">
              {TECHNICAL_ARTICLES.length} MONOGRAPHS &amp; VISUAL PLATES
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-vc-border pt-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-vc-muted">
            <span>CIVIL · MEP · INDUSTRIAL ENGINEERING · PLC &amp; AUTOMATION</span>
            <span>TECHNICAL DESK · PEER-STRUCTURED FIELD HANDBOOK</span>
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-vc-emerald">
            <BookOpen className="h-3.5 w-3.5" />
            Field Handbook &amp; Visual Plates
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-vc-cyan sm:text-4xl">
            Engineering Guides &amp; Reference Posters
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-vc-muted">
            Practical monographs for civil, MEP, industrial engineering, PLC
            automation, and applied science—structured like a field tabloid with
            photographic reference plates and interactive calculators.
          </p>
        </motion.div>

        {/* Category Section Index */}
        <motion.div
          variants={fadeUp}
          className="flex flex-wrap items-center gap-2 border-b border-vc-border pb-4"
        >
          {ARTICLE_CATEGORIES.map((cat) => {
            const active = selectedCat === cat;
            return (
              <motion.button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                whileTap={{ scale: 0.96 }}
                transition={snappySpring}
                className={`relative rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "text-white"
                    : "bg-[#EAECE8] text-vc-text hover:bg-[#DFE3DD]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="guide-category-pill"
                    transition={snappySpring}
                    className="absolute inset-0 z-0 rounded-full bg-vc-cyan shadow-sm"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </motion.button>
            );
          })}
        </motion.div>
      </motion.section>

      {/* Featured Cover Story Spread (only in All view) */}
      {selectedCat === "All" && coverStory && (
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={defaultSpring}
          className="overflow-hidden rounded-2xl border-2 border-vc-border bg-vc-surface shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-vc-border bg-vc-bg px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em]">
            <span className="inline-flex items-center gap-1.5 text-vc-emerald">
              <Sparkles className="h-3.5 w-3.5" />
              COVER STORY · ISSUE LEAD
            </span>
            <span className="text-vc-muted">
              {coverStory.category} · {coverStory.readTime}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <Link
              href={`/guides/${coverStory.slug}`}
              className="group relative block overflow-hidden border-b border-vc-border bg-vc-bg lg:col-span-7 lg:border-b-0 lg:border-r"
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverStory.posterPath}
                  alt={coverStory.posterAlt}
                  width={1200}
                  height={900}
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </div>
              <div className="border-t border-vc-border bg-vc-surface/95 px-4 py-2 text-[11px] font-medium text-vc-muted">
                COVER PLATE · {coverStory.posterAlt}
              </div>
            </Link>

            <div className="flex flex-col justify-between p-6 lg:col-span-5">
              <div className="space-y-4">
                <div className="space-y-2">
                  <span className="inline-block rounded-sm bg-vc-mint px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-vc-cyan">
                    {coverStory.category}
                  </span>
                  <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-vc-text">
                    <Link
                      href={`/guides/${coverStory.slug}`}
                      className="transition-colors hover:text-vc-cyan"
                    >
                      {coverStory.title}
                    </Link>
                  </h2>
                  <p className="text-xs font-medium leading-relaxed text-vc-muted">
                    {coverStory.subtitle}
                  </p>
                </div>

                <p className="border-l-2 border-vc-emerald pl-3 text-sm leading-relaxed text-vc-text/90">
                  {coverStory.summary}
                </p>

                <div className="space-y-1.5 border-t border-vc-border pt-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-vc-muted">
                    Inside This Monograph
                  </div>
                  <ul className="space-y-1.5 text-xs text-vc-text">
                    {coverStory.sections.slice(0, 3).map((sec) => (
                      <li key={sec.heading} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-vc-emerald" />
                        <span className="font-medium">{sec.heading}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 border-t border-vc-border pt-4">
                <Link
                  href={`/guides/${coverStory.slug}`}
                  className="inline-flex w-full items-center justify-between rounded-xl bg-vc-cyan px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-vc-cyan/90"
                >
                  <span>Read Cover Story &amp; View Plate</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {/* Editorial Grid Header */}
      <div className="flex items-center justify-between border-b border-vc-border pb-2">
        <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-vc-text">
          {selectedCat === "All"
            ? "All Field Monographs & Technical Dispatches"
            : `${selectedCat} — Dispatches (${filtered.length})`}
        </h2>
        <span className="text-[11px] font-medium text-vc-muted">
          Sorted by Editorial Index
        </span>
      </div>

      {/* Numbered Tabloid Grid */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((article, idx) => {
          const globalIndex = TECHNICAL_ARTICLES.findIndex(
            (a) => a.slug === article.slug
          );
          const issueNo = formatIssueNumber(globalIndex >= 0 ? globalIndex : idx);

          return (
            <motion.div
              key={article.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { ...defaultSpring, delay: Math.min(idx * 0.04, 0.36) },
              }}
              whileHover={{ y: -4 }}
              transition={snappySpring}
            >
              <Tilt maxTilt={4} perspective={900} className="h-full">
                <Shine
                  enableOnHover
                  opacity={0.16}
                  color="#10B981"
                  className="h-full rounded-2xl"
                >
                  <Link
                    href={`/guides/${article.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-vc-border bg-vc-surface shadow-sm transition-shadow hover:border-vc-cyan/60 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between border-b border-vc-border bg-vc-bg/80 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-vc-muted">
                      <span className="text-vc-cyan">{issueNo}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {article.readTime}
                      </span>
                    </div>

                    <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-vc-border bg-vc-bg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={article.posterPath}
                        alt={article.posterAlt}
                        width={800}
                        height={600}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="rounded-full bg-vc-mint px-2.5 py-0.5 font-semibold text-vc-cyan">
                            {article.category}
                          </span>
                        </div>
                        <h3 className="text-base font-bold leading-snug text-vc-text group-hover:text-vc-cyan">
                          {article.title}
                        </h3>
                        <p className="line-clamp-2 text-xs leading-relaxed text-vc-muted">
                          {article.summary}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-vc-border pt-3 text-xs font-semibold text-vc-cyan">
                        <span className="inline-flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5" />
                          Read Paper &amp; View Poster
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  </Link>
                </Shine>
              </Tilt>
            </motion.div>
          );
        })}
      </section>
    </div>
  );
}
