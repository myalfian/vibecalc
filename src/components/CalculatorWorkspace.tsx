"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  FileText,
  Loader2,
  Pin,
  PinOff,
  RotateCcw,
  Share2,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  RippleButton,
  RippleButtonRipples,
} from "@animate-ui/react/primitives/buttons/ripple";
import { SlidingNumber } from "@animate-ui/react/primitives/texts/sliding-number";
import { AnimatePresence, motion } from "motion/react";
import { fadeUp, snappySpring } from "@/lib/motion";
import { CATEGORY_META, getCalculatorBySlug } from "@/calculators/registry";
import {
  ENGINEERING_DISCLAIMER,
  type CalculatorModule,
  type CalculationSnapshot,
  type UnitSystem,
} from "@/calculators/types";
import { convertValue, roundToSigOrDec } from "@/calculators/units";
import {
  getPinnedSlugs,
  getUnitPreference,
  recordRecentSlug,
  setUnitPreference,
  togglePinnedSlug,
} from "@/lib/storage";
import { FlowStepper } from "./FlowStepper";
import { MicroDiagram } from "./MicroDiagram";
import { StandardsDrawer } from "./StandardsDrawer";
import { ToastStack, type ToastItem } from "./Toast";

interface CalculatorWorkspaceProps {
  slug: string;
  snapshotId?: string;
}

function buildInitialInputStrings(
  calculator: CalculatorModule,
  unitSystem: UnitSystem,
  valuesSi?: Record<string, number>
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const field of calculator.fields) {
    const siVal = valuesSi?.[field.key] ?? field.defaultSi;
    const converted = convertValue(siVal, field.unitDimension, "SI", unitSystem);
    out[field.key] = String(roundToSigOrDec(converted, 5));
  }
  return out;
}

export function CalculatorWorkspace({
  slug,
  snapshotId,
}: CalculatorWorkspaceProps) {
  const calculator = getCalculatorBySlug(slug);
  if (!calculator) {
    throw new Error(`Unknown calculator slug: ${slug}`);
  }
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("SI");
  const [inputStrings, setInputStrings] = useState<Record<string, string>>(() =>
    buildInitialInputStrings(calculator, "SI")
  );
  const [isPinned, setIsPinned] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copiedMode, setCopiedMode] = useState<"md" | "txt" | "share" | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [loadedSnapshot, setLoadedSnapshot] = useState<CalculationSnapshot | null>(null);
  const [resetSpin, setResetSpin] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (message: string, tone: "success" | "info" = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    setTimeout(() => dismissToast(id), 2600);
  };

  useEffect(() => {
    recordRecentSlug(calculator.slug);
    setIsPinned(getPinnedSlugs().includes(calculator.slug));

    if (snapshotId) {
      fetch(`/api/calculations/${encodeURIComponent(snapshotId)}`)
        .then((res) =>
          res.ok
            ? (res.json() as Promise<{ snapshot?: CalculationSnapshot }>)
            : null
        )
        .then((data) => {
          if (data?.snapshot && data.snapshot.slug === calculator.slug) {
            const snap = data.snapshot;
            setLoadedSnapshot(snap);
            setUnitSystem(snap.unitSystem);
            const nextStrings: Record<string, string> = {};
            for (const f of calculator.fields) {
              const v = snap.inputs[f.key];
              nextStrings[f.key] = v !== undefined ? String(v) : String(f.defaultSi);
            }
            setInputStrings(nextStrings);
          }
        })
        .catch(() => {
          // Ignore snapshot fetch failure; fall back to defaults
        });
      return;
    }

    const pref = getUnitPreference();
    if (pref !== "SI") {
      setUnitSystem(pref);
      setInputStrings(buildInitialInputStrings(calculator, pref));
    }
  }, [calculator, snapshotId]);

  const numericInputs = useMemo(() => {
    const parsed: Record<string, number> = {};
    for (const field of calculator.fields) {
      const raw = inputStrings[field.key] ?? "";
      const num = raw.trim() === "" ? NaN : Number(raw);
      parsed[field.key] = num;
    }
    return parsed;
  }, [calculator.fields, inputStrings]);

  const result = useMemo(
    () => calculator.compute(numericInputs, unitSystem),
    [calculator, numericInputs, unitSystem]
  );

  const pulseKey = useMemo(
    () => `${unitSystem}:${JSON.stringify(numericInputs)}`,
    [unitSystem, numericInputs]
  );

  const handleUnitToggle = (nextUnit: UnitSystem) => {
    if (nextUnit === unitSystem) return;
    const nextStrings: Record<string, string> = {};
    for (const field of calculator.fields) {
      const currentVal = numericInputs[field.key];
      if (currentVal !== undefined && Number.isFinite(currentVal)) {
        const converted = convertValue(
          currentVal,
          field.unitDimension,
          unitSystem,
          nextUnit
        );
        nextStrings[field.key] = String(roundToSigOrDec(converted, 5));
      } else {
        nextStrings[field.key] = inputStrings[field.key] ?? "";
      }
    }
    setUnitSystem(nextUnit);
    setUnitPreference(nextUnit);
    setInputStrings(nextStrings);
  };

  const applyPreset = (valuesSi: Record<string, number>) => {
    setInputStrings(buildInitialInputStrings(calculator, unitSystem, valuesSi));
  };

  const handleReset = () => {
    setResetSpin((c) => c + 1);
    setInputStrings(buildInitialInputStrings(calculator, unitSystem));
    pushToast("Inputs reset to defaults", "info");
  };

  const handleTogglePin = () => {
    const next = togglePinnedSlug(calculator.slug);
    const pinned = next.includes(calculator.slug);
    setIsPinned(pinned);
    pushToast(pinned ? "Pinned to Favorites" : "Removed from Favorites", "info");
  };

  const buildReport = (format: "md" | "txt") => {
    const ts = new Date().toISOString();
    const inputLines = calculator.fields.map((f) => {
      const unit = unitSystem === "SI" ? f.siUnit : f.imperialUnit;
      const val = inputStrings[f.key] ?? "—";
      return format === "md"
        ? `- **${f.label} (${f.symbol ?? f.key}):** \`${val} ${unit}\``
        : `  - ${f.label} (${f.symbol ?? f.key}): ${val} ${unit}`;
    });

    const outputLines = result.outputs.map((o) =>
      format === "md"
        ? `- **${o.label}:** \`${o.formatted} ${o.unit}\``
        : `  - ${o.label}: ${o.formatted} ${o.unit}`
    );

    if (format === "md") {
      return [
        `# VibeCalc Engineering Field Report: ${calculator.title}`,
        `**Timestamp:** ${ts} | **Unit System:** ${unitSystem}`,
        `**Formula:** \`${calculator.formulaDisplay}\``,
        `**Classification:** ${result.classification.label} — ${result.classification.detail}`,
        "",
        "## Inputs",
        ...inputLines,
        "",
        "## Computed Outputs",
        ...outputLines,
        "",
        "## Standards & Assumptions",
        `- **Standards:** ${calculator.standards.join(", ")}`,
        ...calculator.assumptions.map((a) => `- ${a}`),
        "",
        `> **${ENGINEERING_DISCLAIMER}**`,
      ].join("\n");
    }

    return [
      `VIBECALC FIELD REPORT: ${calculator.title.toUpperCase()}`,
      `Timestamp: ${ts} | Unit System: ${unitSystem}`,
      `Formula: ${calculator.formulaDisplay}`,
      `Classification: ${result.classification.label} - ${result.classification.detail}`,
      "",
      "INPUTS:",
      ...inputLines,
      "",
      "OUTPUTS:",
      ...outputLines,
      "",
      `STANDARDS: ${calculator.standards.join(", ")}`,
      "ASSUMPTIONS:",
      ...calculator.assumptions.map((a) => `  * ${a}`),
      "",
      ENGINEERING_DISCLAIMER,
    ].join("\n");
  };

  const handleCopyReport = async (format: "md" | "txt") => {
    try {
      await navigator.clipboard.writeText(buildReport(format));
      setCopiedMode(format);
      pushToast(format === "md" ? "Markdown report copied" : "Text report copied");
      setTimeout(() => setCopiedMode(null), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleShareSnapshot = async () => {
    setSharing(true);
    setShareError(null);
    try {
      const res = await fetch("/api/calculations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: calculator.slug,
          unitSystem,
          inputs: numericInputs,
        }),
      });
      const data = (await res.json()) as {
        sharePath?: string;
        error?: string;
      };
      if (!res.ok || !data.sharePath) {
        setShareError(data.error ?? "Unable to save snapshot.");
        return;
      }
      const fullUrl = `${window.location.origin}${data.sharePath}`;
      await navigator.clipboard.writeText(fullUrl);
      setCopiedMode("share");
      pushToast("Snapshot saved & share link copied");
      setTimeout(() => setCopiedMode(null), 2500);
    } catch {
      setShareError("Network error while saving snapshot.");
    } finally {
      setSharing(false);
    }
  };

  const categoryMeta = CATEGORY_META[calculator.category];
  const toneColors = {
    emerald: "border-vc-emerald/40 bg-vc-emerald/10 text-vc-emerald",
    cyan: "border-vc-cyan/40 bg-vc-cyan/10 text-vc-cyan",
    amber: "border-vc-amber/40 bg-vc-amber/10 text-vc-amber",
    rose: "border-vc-rose/40 bg-vc-rose/10 text-vc-rose",
  }[result.classification.tone];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* ZONE 1: Header & Controls */}
      <div className="flex flex-col gap-4 border-b border-vc-border pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-vc-muted">
            <Link
              href="/"
              className="inline-flex items-center gap-1 hover:text-vc-cyan transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Dashboard
            </Link>
            <span>/</span>
            <span
              className={`rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${categoryMeta.accentClass}`}
            >
              {categoryMeta.label}
            </span>
            {loadedSnapshot && (
              <span className="rounded border border-vc-cyan/40 bg-vc-cyan/10 px-1.5 py-0.5 font-mono text-[10px] text-vc-cyan">
                Snapshot #{loadedSnapshot.id}
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-vc-text">
            {calculator.title}
          </h1>
          <p className="mt-1 text-sm text-vc-muted">{calculator.summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* SI / Imperial Toggle with sliding layoutId */}
          <div
            className="inline-flex rounded-lg border border-vc-border bg-vc-surface p-0.5"
            role="group"
            aria-label="Unit system toggle"
          >
            {(["SI", "Imperial"] as const).map((unit) => {
              const active = unitSystem === unit;
              return (
                <button
                  key={unit}
                  type="button"
                  onClick={() => handleUnitToggle(unit)}
                  className={`relative rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                    active ? "text-white" : "text-vc-muted hover:text-vc-text"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="unit-toggle"
                      transition={snappySpring}
                      className="absolute inset-0 z-0 rounded-md bg-vc-cyan shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{unit}</span>
                </button>
              );
            })}
          </div>

          <motion.button
            type="button"
            onClick={handleTogglePin}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={snappySpring}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              isPinned
                ? "border-vc-cyan/40 bg-vc-mint text-vc-cyan"
                : "border-vc-border bg-vc-surface text-vc-muted hover:text-vc-text"
            }`}
          >
            {isPinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
            {isPinned ? "Pinned" : "Pin"}
          </motion.button>

          <motion.button
            type="button"
            onClick={() => setDrawerOpen(true)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={snappySpring}
            className="inline-flex items-center gap-1.5 rounded-lg border border-vc-border bg-vc-surface px-3 py-1.5 text-xs font-medium text-vc-text transition-colors hover:border-vc-cyan/40"
          >
            <BookOpen className="h-3.5 w-3.5 text-vc-cyan" />
            Standards &amp; Assumptions
          </motion.button>
        </div>
      </div>

      {/* ZONE 2 & 3: Main 2-Column Engineering Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Inputs & Presets */}
        <section className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-vc-border bg-vc-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-vc-muted">
                Input Parameters ({unitSystem})
              </h2>
              <motion.button
                type="button"
                onClick={handleReset}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                transition={snappySpring}
                className="inline-flex items-center gap-1 text-xs text-vc-muted transition-colors hover:text-vc-cyan"
              >
                <motion.span
                  animate={{ rotate: resetSpin * -360 }}
                  transition={snappySpring}
                  className="inline-flex"
                >
                  <RotateCcw className="h-3 w-3" />
                </motion.span>
                Reset
              </motion.button>
            </div>

            <div className="space-y-4">
              {calculator.fields.map((field) => {
                const unitLabel =
                  unitSystem === "SI" ? field.siUnit : field.imperialUnit;
                return (
                  <div key={field.key}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor={`field-${field.key}`}
                        className="text-xs font-medium text-vc-text"
                      >
                        {field.label}
                        {field.symbol && (
                          <span className="ml-1.5 font-mono text-vc-cyan">
                            ({field.symbol})
                          </span>
                        )}
                      </label>
                      <span className="font-mono text-[11px] text-vc-muted">
                        {unitLabel}
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        id={`field-${field.key}`}
                        type="number"
                        step="any"
                        value={inputStrings[field.key] ?? ""}
                        onChange={(e) =>
                          setInputStrings((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-vc-border bg-vc-bg px-3.5 py-2.5 pr-16 font-mono text-sm text-vc-text tabular-nums outline-none transition-colors focus:border-vc-cyan"
                      />
                      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-mono text-xs text-vc-muted">
                        {unitLabel}
                      </span>
                    </div>
                    {field.helpText && (
                      <p className="mt-1 text-[11px] text-vc-muted">
                        {field.helpText}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Presets */}
            {calculator.presets.length > 0 && (
              <div className="mt-6 border-t border-vc-border pt-4">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-vc-muted">
                  <Sparkles className="h-3 w-3 text-vc-cyan" />
                  Quick Engineering Presets
                </div>
                <div className="space-y-2">
                  {calculator.presets.map((preset) => (
                    <motion.button
                      key={preset.label}
                      type="button"
                      onClick={() => applyPreset(preset.valuesSi)}
                      whileHover={{ scale: 1.01, x: 2 }}
                      whileTap={{ scale: 0.98 }}
                      transition={snappySpring}
                      className="w-full rounded-lg border border-vc-border bg-vc-bg/60 px-3 py-2 text-left transition-colors hover:border-vc-cyan/40 hover:bg-vc-surface-elevated"
                    >
                      <div className="text-xs font-medium text-vc-text">
                        {preset.label}
                      </div>
                      <div className="text-[11px] text-vc-muted">
                        {preset.description}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right: Results, Classification, Diagram, Export */}
        <section className="space-y-4 lg:col-span-7">
          {/* Governing Formula & Classification */}
          <div className="rounded-xl border border-vc-border bg-vc-surface p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-vc-muted">
                  Governing Equation
                </div>
                <div className="mt-1 font-mono text-sm text-vc-cyan">
                  {calculator.formulaDisplay}
                </div>
              </div>
              <div className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${toneColors}`}>
                {result.classification.label}
              </div>
            </div>
            <p className="mt-2.5 text-xs text-vc-muted">
              {result.classification.detail}
            </p>

            {/* Warnings */}
            <AnimatePresence>
              {result.warnings.length > 0 && (
                <motion.div
                  key="calc-warnings"
                  variants={fadeUp}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="mt-3 rounded-lg border border-vc-amber/40 bg-vc-amber/10 px-3 py-2 text-xs text-vc-amber"
                >
                  {result.warnings.join(" ")}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Outputs Grid */}
            {result.outputs.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {result.outputs.map((out) => (
                  <motion.div
                    key={out.key}
                    transition={snappySpring}
                    whileHover={{ y: -2 }}
                    className={`rounded-xl border p-4 ${
                      out.isPrimary
                        ? "border-vc-cyan/40 bg-vc-bg sm:col-span-2"
                        : "border-vc-border bg-vc-bg/60"
                    }`}
                  >
                    <div className="text-xs text-vc-muted">{out.label}</div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          out.isPrimary
                            ? "text-3xl text-vc-cyan"
                            : "text-xl text-vc-text"
                        }`}
                      >
                        {out.isPrimary &&
                        Number.isFinite(out.value) &&
                        Math.abs(out.value) < 1e6 &&
                        (out.value === 0 || Math.abs(out.value) >= 1e-3) ? (
                          <SlidingNumber
                            number={Number(out.value.toFixed(2))}
                            decimalPlaces={Number.isInteger(out.value) ? 0 : 2}
                            thousandSeparator=","
                            initiallyStable
                          />
                        ) : (
                          out.formatted
                        )}
                      </span>
                      <span className="font-mono text-sm text-vc-muted">
                        {out.unit}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Visual Micro-Diagram */}
          <MicroDiagram diagram={result.diagram} />

          {/* ZONE 4: Field Report Export & Share Snapshot */}
          <div className="rounded-xl border border-vc-border bg-vc-surface p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-vc-muted">
                  Field Report & Snapshot
                </h3>
                <p className="mt-0.5 text-xs text-vc-muted">
                  Export inputs, standards, and assumptions or create a shareable link.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <motion.button
                  type="button"
                  onClick={() => handleCopyReport("md")}
                  disabled={result.status === "error"}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={snappySpring}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-vc-border bg-vc-bg px-3 py-1.5 text-xs font-medium text-vc-text hover:border-vc-cyan/50 disabled:opacity-40"
                >
                  {copiedMode === "md" ? (
                    <Check className="h-3.5 w-3.5 text-vc-emerald" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-vc-cyan" />
                  )}
                  {copiedMode === "md" ? "Copied MD" : "Copy Markdown"}
                </motion.button>
                <motion.button
                  type="button"
                  onClick={() => handleCopyReport("txt")}
                  disabled={result.status === "error"}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={snappySpring}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-vc-border bg-vc-bg px-3 py-1.5 text-xs font-medium text-vc-text hover:border-vc-cyan/50 disabled:opacity-40"
                >
                  {copiedMode === "txt" ? (
                    <Check className="h-3.5 w-3.5 text-vc-emerald" />
                  ) : (
                    <FileText className="h-3.5 w-3.5 text-vc-muted" />
                  )}
                  {copiedMode === "txt" ? "Copied Text" : "Copy Text"}
                </motion.button>
                <RippleButton
                  type="button"
                  onClick={handleShareSnapshot}
                  disabled={sharing || result.status === "error"}
                  hoverScale={1.02}
                  tapScale={0.97}
                  className="relative inline-flex items-center gap-1.5 overflow-hidden rounded-lg bg-vc-cyan px-3 py-1.5 text-xs font-semibold text-white hover:bg-vc-emerald disabled:opacity-40"
                >
                  <RippleButtonRipples color="rgba(255,255,255,0.3)" />
                  <AnimatePresence mode="wait" initial={false}>
                    {sharing ? (
                      <motion.span
                        key="sharing"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.12 }}
                        className="relative z-10 inline-flex items-center gap-1.5"
                      >
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Saving...
                      </motion.span>
                    ) : copiedMode === "share" ? (
                      <motion.span
                        key="shared"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.12 }}
                        className="relative z-10 inline-flex items-center gap-1.5"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Saved &amp; Copied
                      </motion.span>
                    ) : (
                      <motion.span
                        key="share-idle"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.12 }}
                        className="relative z-10 inline-flex items-center gap-1.5"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        Share Snapshot
                      </motion.span>
                    )}
                  </AnimatePresence>
                </RippleButton>
              </div>
            </div>
            {shareError && (
              <p className="mt-2 text-xs text-vc-rose">{shareError}</p>
            )}
          </div>
        </section>
      </div>

      {/* Live 4-Stage Pipeline */}
      <FlowStepper
        steps={result.formulaSteps}
        status={result.status}
        pulseKey={pulseKey}
      />

      {/* ZONE 5: Visible Engineering Pre-Sizing Disclaimer */}
      <footer className="rounded-xl border border-vc-amber/30 bg-vc-amber/5 px-4 py-3 text-xs text-vc-muted">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-vc-amber" />
          <p className="leading-relaxed">{ENGINEERING_DISCLAIMER}</p>
        </div>
      </footer>

      <StandardsDrawer
        calculator={calculator}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
