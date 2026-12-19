"use client";

import React from "react";
import { motion } from "motion/react";

export type ArticleDiagramKind =
  | "plc-24v-wiring"
  | "plc-timer-ladder"
  | "plc-forward-reverse"
  | "shaft-alignment-boiler"
  | "euler-buckling"
  | "cctv-dvr-network"
  | "hpp-pricing-margin"
  | "pvc-ceiling-miter"
  | "utm-stress-strain"
  | "home-pump-priming"
  | "ai-roadmap-flow"
  | "induction-microwave-physics"
  | "finance-five-stages"
  | "lean-six-sigma-dmaic"
  | "spc-control-chart"
  | "eoq-digital-twin-flow"
  | "lean-muda-kanban-5s"
  | "ie-five-pillars"
  | "ie-golden-rules-hub";

function DiagramDefs() {
  return (
    <defs>
      <linearGradient id="grad-emerald" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#10B981" stopOpacity="0.24" />
        <stop offset="100%" stopColor="#0B5D41" stopOpacity="0.12" />
      </linearGradient>
      <linearGradient id="grad-steel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#E2E8F0" />
      </linearGradient>
      <linearGradient id="grad-water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#BAE6FD" />
        <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.65" />
      </linearGradient>
      <filter id="soft-shadow" x="-10%" y="-10%" width="120%" height="125%">
        <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0F172A" floodOpacity="0.12" />
      </filter>
    </defs>
  );
}

export function ArticleAnimatedDiagram({
  kind,
}: {
  kind: ArticleDiagramKind;
}) {
  switch (kind) {
    case "plc-24v-wiring":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              Animated 24V DC PLC Control Loop
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">24V DC LIVE</span>
          </div>
          <svg viewBox="0 0 360 110" className="h-32 w-full" aria-label="Animated 24V DC PLC control wiring diagram">
            <DiagramDefs />
            <rect x="12" y="28" width="56" height="44" rx="6" fill="url(#grad-steel)" stroke="#1D4ED8" strokeWidth="1.6" filter="url(#soft-shadow)" />
            <text x="40" y="54" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#1E3A8A">24V PSU</text>

            <rect x="92" y="28" width="60" height="44" rx="6" fill="#ECFDF5" stroke="#0B5D41" strokeWidth="1.6" />
            <text x="122" y="54" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#064E3B">PLC CPU</text>

            <rect x="176" y="28" width="56" height="44" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
            <text x="204" y="54" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#92400E">Relay</text>

            <rect x="256" y="28" width="52" height="44" rx="6" fill="#F1F5F9" stroke="#334155" strokeWidth="1.6" />
            <text x="282" y="54" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#0F172A">KM1</text>

            <circle cx="336" cy="50" r="14" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
            <text x="336" y="53" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#0369A1">M</text>

            <line x1="68" y1="50" x2="92" y2="50" stroke="#94A3B8" strokeWidth="2" />
            <line x1="152" y1="50" x2="176" y2="50" stroke="#94A3B8" strokeWidth="2" />
            <line x1="232" y1="50" x2="256" y2="50" stroke="#94A3B8" strokeWidth="2" />
            <line x1="308" y1="50" x2="322" y2="50" stroke="#94A3B8" strokeWidth="2" />

            <motion.circle
              cy="50"
              r="3.5"
              fill="#0F8A5F"
              animate={{ cx: [40, 322] }}
              transition={{ duration: 2.0, repeat: Infinity, ease: "linear" }}
            />
          </svg>
        </div>
      );

    case "plc-timer-ladder":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              TIA Portal S7-1200 · 2s TON/TP Blink
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">PT = T#2S</span>
          </div>
          <svg viewBox="0 0 360 110" className="h-32 w-full" aria-label="Animated PLC timer ladder and blinking LED">
            <line x1="20" y1="20" x2="20" y2="90" stroke="#334155" strokeWidth="2.5" />
            <line x1="20" y1="52" x2="90" y2="52" stroke="#475569" strokeWidth="2" />
            <line x1="90" y1="40" x2="90" y2="64" stroke="#0B5D41" strokeWidth="2" />
            <line x1="108" y1="40" x2="108" y2="64" stroke="#0B5D41" strokeWidth="2" />
            <text x="99" y="34" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#475569">I0.0</text>
            <line x1="108" y1="52" x2="155" y2="52" stroke="#475569" strokeWidth="2" />
            <rect x="155" y="28" width="84" height="50" rx="6" fill="#ECFDF5" stroke="#0B5D41" strokeWidth="1.6" />
            <text x="197" y="46" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="bold" fill="#064E3B">TON / TP</text>
            <rect x="167" y="56" width="60" height="8" rx="4" fill="#D1FAE5" />
            <motion.rect
              x="167"
              y="56"
              height="8"
              rx="4"
              fill="#0F8A5F"
              animate={{ width: [0, 60, 0] }}
              transition={{ duration: 2.0, repeat: Infinity, ease: "easeInOut" }}
            />
            <line x1="239" y1="52" x2="295" y2="52" stroke="#475569" strokeWidth="2" />
            <motion.circle
              cx="315"
              cy="52"
              r="14"
              stroke="#0B5D41"
              strokeWidth="2"
              animate={{ fill: ["#D1FAE5", "#10B981", "#D1FAE5"] }}
              transition={{ duration: 2.0, repeat: Infinity }}
            />
            <text x="315" y="80" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#475569">Q0.0 LED</text>
          </svg>
        </div>
      );

    case "plc-forward-reverse":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              Forward / Reverse Interlock (S7-200)
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">KM1 ⇄ KM2</span>
          </div>
          <svg viewBox="0 0 360 110" className="h-32 w-full" aria-label="Animated forward reverse motor interlock diagram">
            <rect x="24" y="18" width="110" height="32" rx="6" fill="#ECFDF5" stroke="#0B5D41" strokeWidth="1.5" />
            <text x="79" y="38" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#064E3B">KM1 (FWD) · NC KM2</text>
            <rect x="24" y="62" width="110" height="32" rx="6" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
            <text x="79" y="82" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#1E3A8A">KM2 (REV) · NC KM1</text>

            <motion.circle
              cx="260"
              cy="55"
              r="28"
              fill="#F8FAFC"
              stroke="#334155"
              strokeWidth="2"
              strokeDasharray="10 6"
              animate={{ rotate: [0, 180, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              style={{ originX: "260px", originY: "55px" }}
            />
            <text x="260" y="59" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#0B5D41">
              3~ M
            </text>
          </svg>
        </div>
      );

    case "shaft-alignment-boiler":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              Pump–Motor Centerline &amp; Shim Alignment
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">ΔY → 0 mm</span>
          </div>
          <svg viewBox="0 0 360 110" className="h-32 w-full" aria-label="Animated shaft alignment and shim correction">
            <line x1="20" y1="54" x2="340" y2="54" stroke="#0F8A5F" strokeDasharray="5 4" strokeWidth="1.5" />
            <rect x="40" y="34" width="90" height="40" rx="5" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.6" />
            <text x="85" y="58" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#1E3A8A">PUMP</text>

            <rect x="130" y="48" width="46" height="12" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
            <rect x="176" y="46" width="14" height="16" rx="2" fill="#D97706" />

            <motion.g
              animate={{ y: [6, 0, 6], rotate: [2.5, 0, 2.5] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              style={{ originX: "235px", originY: "54px" }}
            >
              <rect x="190" y="48" width="35" height="12" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
              <rect x="225" y="30" width="95" height="48" rx="6" fill="#E2E8F0" stroke="#334155" strokeWidth="1.6" />
              <text x="272" y="58" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#0F172A">MOTOR</text>
            </motion.g>
          </svg>
        </div>
      );

    case "euler-buckling":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              Euler Column Buckling · P_cr = π²EI / (KL)²
            </span>
            <span className="font-mono text-[11px] text-vc-amber">1.874 kN · 202 MPa</span>
          </div>
          <svg viewBox="0 0 360 110" className="h-32 w-full" aria-label="Animated Euler column buckling curve">
            <line x1="180" y1="22" x2="180" y2="96" stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1.5" />
            <motion.path
              fill="none"
              stroke="#0B5D41"
              strokeWidth="4"
              strokeLinecap="round"
              animate={{
                d: [
                  "M 180 22 Q 180 59 180 96",
                  "M 180 22 Q 214 59 180 96",
                  "M 180 22 Q 180 59 180 96",
                ],
              }}
              transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            />
            <line x1="160" y1="96" x2="200" y2="96" stroke="#334155" strokeWidth="3" />
            <motion.g animate={{ y: [0, 4, 0] }} transition={{ duration: 2.6, repeat: Infinity }}>
              <line x1="180" y1="4" x2="180" y2="18" stroke="#E11D48" strokeWidth="2.5" />
              <polyline points="175,13 180,19 185,13" fill="none" stroke="#E11D48" strokeWidth="2" />
            </motion.g>
          </svg>
        </div>
      );

    case "cctv-dvr-network":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              CCTV Signal Topology (BNC + 12V → DVR → LAN / HDMI)
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">LIVE FEED</span>
          </div>
          <svg viewBox="0 0 360 110" className="h-32 w-full" aria-label="Animated CCTV DVR topology">
            <rect x="16" y="34" width="66" height="40" rx="6" fill="#F1F5F9" stroke="#334155" strokeWidth="1.5" />
            <text x="49" y="57" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#0F172A">Dome Cam</text>

            <rect x="136" y="34" width="76" height="40" rx="6" fill="#ECFDF5" stroke="#0B5D41" strokeWidth="1.6" />
            <text x="174" y="57" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#064E3B">DVR / NVR</text>

            <rect x="268" y="14" width="74" height="32" rx="6" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
            <text x="305" y="34" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#1E3A8A">Router LAN</text>

            <rect x="268" y="62" width="74" height="32" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
            <text x="305" y="82" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#92400E">HDMI Mon</text>

            <line x1="82" y1="54" x2="136" y2="54" stroke="#64748B" strokeWidth="2" />
            <line x1="212" y1="46" x2="268" y2="30" stroke="#64748B" strokeWidth="2" />
            <line x1="212" y1="62" x2="268" y2="78" stroke="#64748B" strokeWidth="2" />

            <motion.circle
              cy="54"
              r="3.5"
              fill="#0F8A5F"
              animate={{ cx: [82, 136] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
            />
          </svg>
        </div>
      );

    case "hpp-pricing-margin":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              Harga Jual = HPP (Bahan + TK + Overhead) + Margin
            </span>
          </div>
          <svg viewBox="0 0 360 80" className="h-24 w-full" aria-label="Animated HPP and margin cost breakdown">
            <motion.rect x="20" y="26" height="24" rx="4" fill="#0B5D41" initial={{ width: 0 }} animate={{ width: 110 }} transition={{ duration: 0.6 }} />
            <motion.rect x="134" y="26" height="24" rx="4" fill="#0F8A5F" initial={{ width: 0 }} animate={{ width: 75 }} transition={{ duration: 0.6, delay: 0.1 }} />
            <motion.rect x="213" y="26" height="24" rx="4" fill="#0284C7" initial={{ width: 0 }} animate={{ width: 55 }} transition={{ duration: 0.6, delay: 0.2 }} />
            <motion.rect x="272" y="26" height="24" rx="4" fill="#D97706" initial={{ width: 0 }} animate={{ width: 68 }} transition={{ duration: 0.6, delay: 0.3 }} />
            <text x="75" y="66" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#334155">Bahan Baku</text>
            <text x="171" y="66" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#334155">Tenaga Kerja</text>
            <text x="240" y="66" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#334155">Overhead</text>
            <text x="306" y="66" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#92400E">Margin</text>
          </svg>
        </div>
      );

    case "pvc-ceiling-miter":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              PVC Ceiling · 45° Miter &amp; Tongue-and-Groove (30–50 cm)
            </span>
          </div>
          <svg viewBox="0 0 360 90" className="h-24 w-full" aria-label="Animated PVC ceiling tongue and groove installation">
            <rect x="30" y="26" width="120" height="32" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
            <motion.rect
              y="26"
              width="120"
              height="32"
              fill="#D1FAE5"
              stroke="#0B5D41"
              strokeWidth="1.5"
              animate={{ x: [195, 150, 195] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            />
            {[60, 100, 140].map((x) => (
              <circle key={x} cx={x} cy="42" r="2.5" fill="#0B5D41" />
            ))}
            <text x="180" y="78" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#475569">
              Sekrup Rangka tiap 30–50 cm · Potong Sudut 45°
            </text>
          </svg>
        </div>
      );

    case "utm-stress-strain":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              UTM Tensile Test · σ = F/A &amp; ε = ΔL/L
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">ASTM E8 / ISO 6892</span>
          </div>
          <svg viewBox="0 0 360 110" className="h-32 w-full" aria-label="Animated UTM stress-strain diagram">
            <DiagramDefs />
            <rect x="28" y="16" width="64" height="78" rx="4" fill="url(#grad-steel)" stroke="#334155" strokeWidth="1.6" filter="url(#soft-shadow)" />
            <motion.rect
              x="36"
              width="48"
              height="10"
              rx="2"
              fill="#0B5D41"
              animate={{ y: [36, 26, 36] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            />
            <line x1="60" y1="46" x2="60" y2="82" stroke="#D97706" strokeWidth="4" />
            <line x1="130" y1="90" x2="330" y2="90" stroke="#64748B" strokeWidth="1.5" />
            <line x1="130" y1="16" x2="130" y2="90" stroke="#64748B" strokeWidth="1.5" />
            <motion.path
              d="M 130 90 L 195 36 Q 245 20 305 42"
              fill="none"
              stroke="#0F8A5F"
              strokeWidth="2.8"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 0.8 }}
            />
            <text x="230" y="104" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#475569">
              Strain (ε) → Stress (σ)
            </text>
          </svg>
        </div>
      );

    case "home-pump-priming":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              Sumur Bor → Foot Valve → Pompa → Toren (Pelampung)
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">PRIMED FLOW</span>
          </div>
          <svg viewBox="0 0 360 110" className="h-32 w-full" aria-label="Animated home water pump to rooftop tank diagram">
            <DiagramDefs />
            <rect x="18" y="64" width="44" height="34" rx="4" fill="url(#grad-water)" stroke="#0284C7" strokeWidth="1.5" filter="url(#soft-shadow)" />
            <text x="40" y="85" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#0369A1">Foot V.</text>

            <rect x="120" y="54" width="64" height="34" rx="6" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.6" />
            <text x="152" y="75" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#1E3A8A">Pompa</text>

            <rect x="266" y="16" width="72" height="54" rx="6" fill="#E0F2FE" stroke="#0B5D41" strokeWidth="1.6" />
            <motion.rect
              x="268"
              width="68"
              rx="4"
              fill="#38BDF8"
              opacity="0.5"
              animate={{ y: [50, 32, 50], height: [18, 36, 18] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
            <text x="302" y="82" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#064E3B">Toren</text>

            <path d="M 40 64 L 40 71 L 120 71 M 184 71 L 230 71 L 230 30 L 266 30" fill="none" stroke="#0284C7" strokeWidth="2.5" />
            <motion.circle
              r="3.5"
              fill="#0B5D41"
              animate={{ cx: [40, 120, 230, 266], cy: [71, 71, 30, 30] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
            />
          </svg>
        </div>
      );

    case "ai-roadmap-flow":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              10-Part AI Engineer Roadmap &amp; Agent Loop
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">FOUNDATION → AGENT</span>
          </div>
          <svg viewBox="0 0 360 95" className="h-28 w-full" aria-label="Animated AI learning roadmap">
            {[
              { x: 14, label: "1. AI Base" },
              { x: 84, label: "3. DL/ML" },
              { x: 154, label: "5. MLOps" },
              { x: 224, label: "7. RAG" },
              { x: 294, label: "10. Career" },
            ].map((node, idx) => (
              <motion.g
                key={node.label}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: [0.55, 1, 0.55] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: idx * 0.3 }}
              >
                <rect x={node.x} y="28" width="58" height="34" rx="6" fill="#ECFDF5" stroke="#0B5D41" strokeWidth="1.5" />
                <text x={node.x + 29} y="49" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#064E3B">
                  {node.label}
                </text>
              </motion.g>
            ))}
          </svg>
        </div>
      );

    case "induction-microwave-physics":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              25 kHz Induction Eddy Currents &amp; 2.45 GHz Waves
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">EM PHYSICS</span>
          </div>
          <svg viewBox="0 0 360 110" className="h-32 w-full" aria-label="Animated induction eddy current and microwave diagram">
            <rect x="44" y="34" width="100" height="34" rx="4" fill="#CBD5E1" stroke="#334155" strokeWidth="1.6" />
            <text x="94" y="55" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#0F172A">Panci Baja</text>
            <rect x="52" y="78" width="84" height="10" rx="4" fill="#D97706" />
            <motion.path
              d="M 60 76 Q 94 58 128 76"
              fill="none"
              stroke="#E11D48"
              strokeWidth="2"
              strokeDasharray="4 3"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            />
            <rect x="210" y="22" width="120" height="66" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
            <motion.path
              d="M 222 55 Q 242 35 262 55 T 302 55 T 322 55"
              fill="none"
              stroke="#E11D48"
              strokeWidth="2.2"
              animate={{ x: [0, 8, 0] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
            <text x="270" y="78" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#92400E">
              2.45 GHz Magnetron
            </text>
          </svg>
        </div>
      );

    case "finance-five-stages":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              5 Tahap Pencatatan Keuangan Usaha
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">LVL 1 → LVL 5</span>
          </div>
          <svg viewBox="0 0 360 95" className="h-28 w-full" aria-label="Animated 5-stage business financial maturity stairs">
            {[
              { x: 18, y: 62, h: 20, label: "1.Buku" },
              { x: 86, y: 50, h: 32, label: "2.Acak" },
              { x: 154, y: 38, h: 44, label: "3.Rumus" },
              { x: 222, y: 26, h: 56, label: "4.Dash" },
              { x: 290, y: 14, h: 68, label: "5.Data" },
            ].map((bar, idx) => (
              <motion.g
                key={bar.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.12 }}
              >
                <rect x={bar.x} y={bar.y} width="52" height={bar.h} rx="4" fill={idx >= 3 ? "#0B5D41" : "#0F8A5F"} opacity={0.45 + idx * 0.13} />
                <text x={bar.x + 26} y="92" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#334155">
                  {bar.label}
                </text>
              </motion.g>
            ))}
          </svg>
        </div>
      );

    case "lean-six-sigma-dmaic":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              Lean Six Sigma DMAIC · Digital Lean Cycle
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">TQM · TPM · KAIZEN</span>
          </div>
          <svg viewBox="0 0 360 95" className="h-28 w-full" aria-label="Animated DMAIC cycle">
            {[
              { x: 14, label: "D · Define" },
              { x: 84, label: "M · Measure" },
              { x: 154, label: "A · Analyze" },
              { x: 224, label: "I · Improve" },
              { x: 294, label: "C · Control" },
            ].map((step, idx) => (
              <motion.g
                key={step.label}
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, delay: idx * 0.25 }}
              >
                <rect x={step.x} y="28" width="58" height="36" rx="6" fill="#ECFDF5" stroke="#0B5D41" strokeWidth="1.5" />
                <text x={step.x + 29} y="50" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#064E3B">
                  {step.label}
                </text>
              </motion.g>
            ))}
          </svg>
        </div>
      );

    case "spc-control-chart":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              Statistical Process Control (X̄ Chart · UCL / CL / LCL)
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">IN CONTROL</span>
          </div>
          <svg viewBox="0 0 360 105" className="h-28 w-full" aria-label="Animated SPC X-bar control chart">
            <line x1="36" y1="22" x2="340" y2="22" stroke="#E11D48" strokeDasharray="4 3" strokeWidth="1.4" />
            <text x="18" y="25" fontSize="8" fontFamily="monospace" fill="#E11D48">UCL</text>
            <line x1="36" y1="54" x2="340" y2="54" stroke="#0B5D41" strokeWidth="1.4" />
            <text x="18" y="57" fontSize="8" fontFamily="monospace" fill="#0B5D41">CL</text>
            <line x1="36" y1="86" x2="340" y2="86" stroke="#E11D48" strokeDasharray="4 3" strokeWidth="1.4" />
            <text x="18" y="89" fontSize="8" fontFamily="monospace" fill="#E11D48">LCL</text>
            <motion.polyline
              points="46,56 88,42 130,62 172,38 214,58 256,48 298,64 332,44"
              fill="none"
              stroke="#0284C7"
              strokeWidth="2.2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.0, repeat: Infinity, repeatDelay: 1.0 }}
            />
          </svg>
        </div>
      );

    case "eoq-digital-twin-flow":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              EOQ Sawtooth Inventory &amp; Digital Twin Sync
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">Q* = √(2DS / H)</span>
          </div>
          <svg viewBox="0 0 360 105" className="h-28 w-full" aria-label="Animated EOQ inventory sawtooth curve">
            <line x1="28" y1="86" x2="338" y2="86" stroke="#64748B" strokeWidth="1.5" />
            <line x1="28" y1="16" x2="28" y2="86" stroke="#64748B" strokeWidth="1.5" />
            <line x1="28" y1="68" x2="338" y2="68" stroke="#D97706" strokeDasharray="4 3" strokeWidth="1.3" />
            <text x="336" y="64" textAnchor="end" fontSize="8" fontFamily="monospace" fill="#D97706">Safety Stock</text>
            <motion.polyline
              points="32,24 128,72 128,24 224,72 224,24 320,72"
              fill="none"
              stroke="#0B5D41"
              strokeWidth="2.4"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 0.8 }}
            />
          </svg>
        </div>
      );

    case "lean-muda-kanban-5s":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              Lean Pull System (Kanban) &amp; Siklus 5S
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">JIT · 2-BIN · KAIZEN</span>
          </div>
          <svg viewBox="0 0 360 110" className="h-32 w-full" aria-label="Animated Kanban pull system and 5S cycle">
            <rect x="18" y="34" width="88" height="44" rx="6" fill="#F1F5F9" stroke="#334155" strokeWidth="1.6" />
            <text x="62" y="54" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#0F172A">St. Pemotongan</text>
            <text x="62" y="68" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#64748B">(Hulu)</text>

            <rect x="218" y="34" width="88" height="44" rx="6" fill="#ECFDF5" stroke="#0B5D41" strokeWidth="1.6" />
            <text x="262" y="54" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#064E3B">St. Perakitan</text>
            <text x="262" y="68" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#0F8A5F">(Hilir)</text>

            <line x1="106" y1="62" x2="218" y2="62" stroke="#64748B" strokeWidth="2" />
            <motion.rect
              y="18"
              width="32"
              height="16"
              rx="3"
              fill="#FEF3C7"
              stroke="#D97706"
              strokeWidth="1.4"
              animate={{ x: [236, 62, 236] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.circle
              cy="62"
              r="4"
              fill="#0B5D41"
              animate={{ cx: [106, 218] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
            />
            <text x="162" y="14" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#D97706">
              ← Sinyal Kartu Kanban (Pull)
            </text>
            <text x="162" y="98" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#475569">
              5S: Seiri · Seiton · Seiso · Seiketsu · Shitsuke
            </text>
          </svg>
        </div>
      );

    case "ie-five-pillars":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              Peta Sinergi Lima Pilar Teknik Industri
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">LEAN · 6σ · QC · ERGO · OR</span>
          </div>
          <svg viewBox="0 0 360 110" className="h-32 w-full" aria-label="Animated 5 pillars of Industrial Engineering">
            <DiagramDefs />
            {[
              { x: 14, label: "1. Lean", sub: "Aliran" },
              { x: 84, label: "2. 6-Sigma", sub: "Variasi" },
              { x: 154, label: "3. QC/VSM", sub: "Poka-Yoke" },
              { x: 224, label: "4. Ergo", sub: "Manusia" },
              { x: 294, label: "5. Riset Op", sub: "EOQ/LP" },
            ].map((p, idx) => (
              <motion.g
                key={p.label}
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, delay: idx * 0.2 }}
              >
                <rect x={p.x} y="14" width="58" height="44" rx="6" fill="#ECFDF5" stroke="#0B5D41" strokeWidth="1.5" />
                <text x={p.x + 29} y="34" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="bold" fill="#064E3B">
                  {p.label}
                </text>
                <text x={p.x + 29} y="48" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#0F8A5F">
                  {p.sub}
                </text>
                <line x1={p.x + 29} y1="58" x2={p.x + 29} y2="74" stroke="#94A3B8" strokeWidth="1.4" />
              </motion.g>
            ))}
            <rect x="65" y="74" width="230" height="24" rx="6" fill="#0B5D41" />
            <text x="180" y="90" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="bold" fill="#FFFFFF">
              KEUNGGULAN OPERASIONAL BERKELANJUTAN
            </text>
          </svg>
        </div>
      );

    case "ie-golden-rules-hub":
      return (
        <div className="rounded-2xl border border-vc-border bg-vc-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-vc-cyan">
              VSM Current → Future State &amp; Aturan 5 Detik
            </span>
            <span className="font-mono text-[11px] text-vc-emerald">GEMBA · PARETO · POKA-YOKE</span>
          </div>
          <svg viewBox="0 0 360 105" className="h-28 w-full" aria-label="Animated VSM current to future state flow">
            <DiagramDefs />
            <rect x="16" y="24" width="110" height="52" rx="8" fill="url(#grad-steel)" stroke="#64748B" strokeWidth="1.4" filter="url(#soft-shadow)" />
            <text x="71" y="47" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="bold" fill="#334155">Current State</text>
            <text x="71" y="62" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#E11D48">~5% Value-Added</text>

            <motion.path
              d="M 136 50 L 220 50 M 212 44 L 220 50 L 212 56"
              fill="none"
              stroke="#0B5D41"
              strokeWidth="2.4"
              strokeLinecap="round"
              animate={{ x: [0, 6, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />

            <rect x="234" y="24" width="110" height="52" rx="8" fill="url(#grad-emerald)" stroke="#0B5D41" strokeWidth="1.6" filter="url(#soft-shadow)" />
            <text x="289" y="47" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="bold" fill="#064E3B">Future State</text>
            <text x="289" y="62" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#0F8A5F">Kanban + Poka-Yoke</text>
          </svg>
        </div>
      );
  }
}
