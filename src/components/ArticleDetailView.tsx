"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  ExternalLink,
  Maximize2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { TechnicalArticle } from "@/articles/data";
import { ArticleAnimatedDiagram } from "@/components/ArticleAnimatedDiagram";
import { backdropFade, fadeUp, modalPanel, snappySpring } from "@/lib/motion";

export function ArticleDetailView({ article }: { article: TechnicalArticle }) {
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomOpen]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
      <motion.div
        variants={fadeUp}
        initial="initial"
        animate="animate"
        className="space-y-3 border-b border-vc-border pb-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vc-border/60 pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-vc-muted">
          <span>VibeCalc Technical Review · Monograph</span>
          <span className="text-vc-emerald">{article.category}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-vc-muted">
          <Link
            href="/guides"
            className="inline-flex items-center gap-1 font-medium transition-colors hover:text-vc-cyan"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Handbook &amp; Posters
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
        <p className="max-w-3xl text-sm leading-relaxed text-vc-muted">
          {article.subtitle}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Photographic Reference Poster & Linked Tools */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 space-y-4">
            <figure className="overflow-hidden rounded-2xl border border-vc-border bg-vc-surface shadow-[0_10px_30px_-12px_rgba(15,23,42,0.14)]">
              <div className="flex items-center justify-between border-b border-vc-border bg-gradient-to-r from-vc-surface to-vc-bg px-4 py-2.5 text-xs">
                <span className="font-semibold uppercase tracking-wider text-vc-cyan">
                  Visual Reference Plate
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
                  Inspect Full Size
                </motion.button>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="group relative block w-full cursor-zoom-in overflow-hidden bg-slate-100"
                aria-label="Enlarge visual reference plate"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={article.posterPath}
                  alt={article.posterAlt}
                  width={1200}
                  height={900}
                  decoding="async"
                  className="w-full object-contain transition-transform duration-300 group-hover:scale-[1.015]"
                />
              </button>
              <figcaption className="border-t border-vc-border bg-vc-bg/70 px-4 py-2 text-[11px] leading-snug text-vc-muted">
                {article.posterAlt}
              </figcaption>
            </figure>

            {/* Related VibeCalc Calculators */}
            <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-vc-cyan">
                <Calculator className="h-3.5 w-3.5" />
                Practice With Calculators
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

        {/* Right: Structured Editorial Paper */}
        <article className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-vc-cyan/20 bg-gradient-to-br from-vc-mint/45 via-vc-surface to-vc-bg p-5 shadow-sm">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-vc-cyan">
              <BookOpen className="h-4 w-4" />
              Overview &amp; Field Takeaways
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

          <div className="space-y-6 rounded-2xl border border-vc-border bg-vc-surface p-6 shadow-sm">
            {article.diagramKind && (
              <ArticleAnimatedDiagram kind={article.diagramKind} />
            )}

            {article.sections.map((sec) => (
              <section key={sec.heading} className="space-y-2.5">
                <h2 className="text-base font-bold text-vc-cyan">
                  {sec.heading}
                </h2>
                <p className="text-sm leading-relaxed text-vc-text">
                  {sec.body}
                </p>
                {sec.formulaCallout && (
                  <div className="rounded-xl border border-amber-300/80 bg-amber-50/90 px-4 py-2.5 font-mono text-xs font-semibold text-amber-950 shadow-sm">
                    {sec.formulaCallout}
                  </div>
                )}
                {sec.bullets && (
                  <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-vc-muted">
                    {sec.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
                {sec.table && (
                  <div className="mt-3 overflow-x-auto rounded-xl border border-vc-border shadow-sm">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-vc-cyan text-white">
                        <tr>
                          {sec.table.headers.map((h) => (
                            <th key={h} className="px-3.5 py-2.5 font-semibold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-vc-border bg-vc-bg/40">
                        {sec.table.rows.map((row, idx) => (
                          <tr key={idx} className="hover:bg-vc-mint/25">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-3.5 py-2.5 leading-relaxed ${
                                  cIdx === 0
                                    ? "whitespace-nowrap font-semibold text-vc-text"
                                    : "text-vc-muted"
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </div>

          {article.caseStudies && article.caseStudies.length > 0 && (
            <div className="space-y-4">
              {article.caseStudies.map((cs) => (
                <div
                  key={cs.title}
                  className="rounded-2xl border border-vc-border bg-vc-surface p-5 shadow-sm"
                >
                  <h3 className="text-sm font-bold text-vc-cyan">{cs.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-vc-text">
                    <strong className="text-vc-text">Situasi Lapangan:</strong>{" "}
                    {cs.problem}
                  </p>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-vc-muted">
                    {cs.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {article.closingSummary && (
            <div className="rounded-2xl border-l-4 border-vc-cyan bg-vc-mint/35 p-4 text-xs leading-relaxed text-vc-text">
              <strong className="text-vc-cyan">Catatan Penutup:</strong>{" "}
              {article.closingSummary}
            </div>
          )}

          {article.references && article.references.length > 0 && (
            <div className="rounded-2xl border border-vc-border bg-vc-surface p-5 shadow-sm">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-vc-cyan">
                Further Reading &amp; References
              </h3>
              <ul className="space-y-2.5">
                {article.references.map((ref) => (
                  <li
                    key={ref.url}
                    className="rounded-xl border border-vc-border bg-vc-bg px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-vc-text">
                        {ref.author}{" "}
                        <span className="font-normal text-vc-muted">
                          · {ref.date} · {ref.format}
                        </span>
                      </span>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-semibold text-vc-cyan hover:text-vc-emerald"
                      >
                        Source
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <p className="mt-1 text-vc-muted">{ref.summary}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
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
                className="absolute right-4 top-4 z-10 rounded-full bg-vc-surface/95 p-2 text-vc-text shadow-md transition-colors hover:bg-vc-mint"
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
