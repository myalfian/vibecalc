"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, FileText } from "lucide-react";
import { Shine } from "@animate-ui/react/primitives/effects/shine";
import { Tilt } from "@animate-ui/react/primitives/effects/tilt";
import { motion } from "motion/react";
import { TECHNICAL_ARTICLES, type TechnicalArticle } from "@/articles/data";
import { defaultSpring, fadeUp, snappySpring, staggerContainer } from "@/lib/motion";

const ARTICLE_CATEGORIES: Array<TechnicalArticle["category"] | "All"> = [
  "All",
  "Pumps & Piping",
  "HVAC & Refrigeration",
  "Fire Protection",
  "Electrical & Controls",
];

export default function GuidesPage() {
  const [selectedCat, setSelectedCat] = useState<
    TechnicalArticle["category"] | "All"
  >("All");

  const filtered = useMemo(() => {
    if (selectedCat === "All") return TECHNICAL_ARTICLES;
    return TECHNICAL_ARTICLES.filter((a) => a.category === selectedCat);
  }, [selectedCat]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <motion.section
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-4"
      >
        <motion.div variants={fadeUp} className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-vc-emerald">
            <BookOpen className="h-3.5 w-3.5" />
            Engineering Papers &amp; Realistic Posters
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-vc-cyan sm:text-3xl">
            Technical Guides &amp; Field Posters
          </h1>
          <p className="max-w-2xl text-sm text-vc-muted">
            Practical MEP, piping, HVAC, fire protection, and electrical papers paired
            with high-resolution technical posters and linked calculators.
          </p>
        </motion.div>

        <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-2">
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

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((article, idx) => (
          <motion.div
            key={article.slug}
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { ...defaultSpring, delay: idx * 0.04 },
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
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-vc-border bg-vc-bg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={article.posterPath}
                      alt={article.posterAlt}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="rounded-full bg-vc-mint px-2.5 py-0.5 font-semibold text-vc-cyan">
                          {article.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-vc-muted">
                          <Clock className="h-3 w-3" />
                          {article.readTime}
                        </span>
                      </div>
                      <h2 className="text-base font-bold leading-snug text-vc-text group-hover:text-vc-cyan">
                        {article.title}
                      </h2>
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
        ))}
      </section>
    </div>
  );
}
