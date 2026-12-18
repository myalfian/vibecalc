"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  Maximize2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { TechnicalArticle } from "@/articles/data";
import { backdropFade, modalPanel, snappySpring } from "@/lib/motion";

export function ArticleDetailView({ article }: { article: TechnicalArticle }) {
  const [zoomOpen, setZoomOpen] = useState(false);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
      <div className="space-y-3 border-b border-vc-border pb-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-vc-muted">
          <Link
            href="/guides"
            className="inline-flex items-center gap-1 font-medium hover:text-vc-cyan"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Papers &amp; Posters
          </Link>
          <span>/</span>
          <span className="rounded-full bg-vc-mint px-2.5 py-0.5 font-semibold text-vc-cyan">
            {article.category}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {article.readTime}
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-vc-text sm:text-3xl">
          {article.title}
        </h1>
        <p className="text-sm text-vc-muted">{article.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Realistic Engineering Poster */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 space-y-3">
            <div className="overflow-hidden rounded-2xl border border-vc-border bg-vc-surface shadow-sm">
              <div className="flex items-center justify-between border-b border-vc-border px-4 py-2.5 text-xs">
                <span className="font-semibold uppercase tracking-wider text-vc-cyan">
                  Realistic Reference Poster
                </span>
                <motion.button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  transition={snappySpring}
                  className="inline-flex items-center gap-1 rounded-full bg-vc-mint px-2.5 py-1 text-[11px] font-semibold text-vc-cyan"
                >
                  <Maximize2 className="h-3 w-3" />
                  Zoom
                </motion.button>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="block w-full cursor-zoom-in bg-vc-bg"
                aria-label="Enlarge engineering poster"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={article.posterPath}
                  alt={article.posterAlt}
                  className="w-full object-contain"
                />
              </button>
            </div>

            {/* Related VibeCalc Calculators */}
            <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-vc-cyan">
                <Calculator className="h-3.5 w-3.5" />
                Related Calculators
              </div>
              <div className="space-y-2">
                {article.relatedCalculators.map((rc) => (
                  <Link
                    key={rc.slug}
                    href={`/calc/${rc.slug}`}
                    className="flex items-center justify-between rounded-xl border border-vc-border bg-vc-bg px-3 py-2 text-xs font-medium text-vc-text transition-colors hover:border-vc-cyan/50 hover:text-vc-cyan"
                  >
                    <span>{rc.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-vc-muted" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Structured Technical Paper */}
        <article className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-vc-cyan/25 bg-vc-mint/35 p-5">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-vc-cyan">
              <BookOpen className="h-4 w-4" />
              Abstract &amp; Key Takeaways
            </div>
            <p className="mb-3 text-sm leading-relaxed text-vc-text">
              {article.summary}
            </p>
            <ul className="space-y-2">
              {article.keyTakeaways.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs leading-relaxed text-vc-text"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-vc-emerald" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-5 rounded-2xl border border-vc-border bg-vc-surface p-6 shadow-sm">
            {article.sections.map((sec) => (
              <section key={sec.heading} className="space-y-2">
                <h2 className="text-base font-bold text-vc-cyan">
                  {sec.heading}
                </h2>
                <p className="text-sm leading-relaxed text-vc-text">
                  {sec.body}
                </p>
                {sec.bullets && (
                  <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-vc-muted">
                    {sec.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </article>
      </div>

      {/* Poster Zoom Lightbox */}
      <AnimatePresence>
        {zoomOpen && (
          <motion.div
            key="poster-lightbox"
            variants={backdropFade}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={() => setZoomOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Zoomed engineering poster"
          >
            <motion.div
              variants={modalPanel}
              initial="initial"
              animate="animate"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] max-w-4xl overflow-auto rounded-2xl border border-vc-border bg-vc-surface p-2 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="absolute right-4 top-4 z-10 rounded-full bg-vc-surface/90 p-2 text-vc-text shadow-md hover:bg-vc-mint"
                aria-label="Close poster zoom"
              >
                <X className="h-4 w-4" />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.posterPath}
                alt={article.posterAlt}
                className="max-h-[85vh] w-auto rounded-xl object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
