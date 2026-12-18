"use client";

import React from "react";
import { BookOpen, ShieldAlert, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ENGINEERING_DISCLAIMER, type CalculatorModule } from "@/calculators/types";
import { backdropFade, drawerSlide, snappySpring } from "@/lib/motion";

interface StandardsDrawerProps {
  calculator: CalculatorModule;
  open: boolean;
  onClose: () => void;
}

export function StandardsDrawer({
  calculator,
  open,
  onClose,
}: StandardsDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="standards-backdrop"
          variants={backdropFade}
          initial="initial"
          animate="animate"
          exit="exit"
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Engineering standards and assumptions"
        >
          <motion.div
            key="standards-drawer"
            variants={drawerSlide}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex h-full w-full max-w-md flex-col border-l border-vc-border bg-vc-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-vc-border px-5 py-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-vc-cyan" />
                <h2 className="text-sm font-semibold text-vc-text">
                  Standards, Constants &amp; Assumptions
                </h2>
              </div>
              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                transition={snappySpring}
                className="rounded-lg p-1 text-vc-muted hover:bg-vc-border hover:text-vc-text"
                aria-label="Close standards drawer"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5 text-sm">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-vc-muted">
              Referenced Standards
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {calculator.standards.map((std) => (
                <span
                  key={std}
                  className="rounded-md border border-vc-cyan/30 bg-vc-cyan/10 px-2.5 py-1 font-mono text-xs text-vc-cyan"
                >
                  {std}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-vc-muted">
              Governing Formula
            </h3>
            <div className="mt-2 rounded-lg border border-vc-border bg-vc-bg p-3 font-mono text-xs text-vc-text">
              {calculator.formulaDisplay}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-vc-muted">
              Reference Constants
            </h3>
            <div className="mt-2 space-y-2">
              {calculator.constants.map((c) => (
                <div
                  key={c.symbol}
                  className="flex items-center justify-between rounded-lg border border-vc-border bg-vc-bg/60 px-3 py-2"
                >
                  <div>
                    <span className="font-mono text-xs font-semibold text-vc-cyan">
                      {c.symbol}
                    </span>
                    <span className="ml-2 text-xs text-vc-muted">{c.name}</span>
                  </div>
                  <span className="font-mono text-xs text-vc-text tabular-nums">
                    {c.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-vc-muted">
              Model Assumptions
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-vc-muted">
              {calculator.assumptions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-vc-amber/30 bg-vc-amber/10 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-vc-amber">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>Pre-Sizing Compliance Notice</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-vc-muted">
              {ENGINEERING_DISCLAIMER}
            </p>
          </div>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
