"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { motion } from "motion/react";
import type { FormulaStep } from "@/calculators/types";
import { fadeUp, snappySpring, staggerContainer, viewportOnce } from "@/lib/motion";

interface FlowStepperProps {
  steps: FormulaStep[];
  status: "ok" | "warning" | "error";
  pulseKey: string;
}

const STAGE_INDEX: Record<FormulaStep["stage"], string> = {
  validate: "01",
  normalize: "02",
  compute: "03",
  classify: "04",
};

export function FlowStepper({ steps, status }: FlowStepperProps) {
  return (
    <div className="rounded-xl border border-vc-border bg-vc-surface p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <motion.span
            animate={{ opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            className="h-2 w-2 rounded-full bg-vc-cyan"
          />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-vc-muted">
            Live Calculation Pipeline
          </h3>
        </div>
        <span className="font-mono text-[11px] text-vc-muted">
          Validate → Normalize → Compute → Classify
        </span>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="initial"
        whileInView="animate"
        viewport={viewportOnce}
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {steps.map((step) => {
          const isError = status === "error" && step.stage === "validate";
          const isHalted = status === "error" && step.stage !== "validate";
          const isWarn = status === "warning" && step.stage === "classify";

          return (
            <motion.div
              key={step.stage}
              variants={fadeUp}
              whileHover={{ y: -2 }}
              transition={snappySpring}
              className={`rounded-lg border p-3 transition-colors duration-150 ${
                isError
                  ? "border-vc-rose/50 bg-vc-rose/10"
                  : isHalted
                    ? "border-vc-border/60 bg-vc-bg/40 opacity-60"
                    : isWarn
                      ? "border-vc-amber/40 bg-vc-amber/5"
                      : "border-vc-border bg-vc-bg/60 hover:border-vc-cyan/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold text-vc-cyan">
                  STAGE {STAGE_INDEX[step.stage]}
                </span>
                {isError ? (
                  <XCircle className="h-3.5 w-3.5 text-vc-rose" />
                ) : isWarn ? (
                  <AlertTriangle className="h-3.5 w-3.5 text-vc-amber" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 text-vc-emerald" />
                )}
              </div>
              <div className="mt-1 text-xs font-medium text-vc-text">
                {step.title}
              </div>
              <div className="mt-1.5 truncate font-mono text-[11px] text-vc-muted" title={step.expression}>
                {step.expression}
              </div>
              <div className="mt-1 truncate font-mono text-xs font-semibold text-vc-text tabular-nums" title={step.result}>
                {step.result}
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
