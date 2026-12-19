"use client";

import React from "react";
import { motion } from "motion/react";
import type { DiagramPayload } from "@/calculators/types";
import { formatEngineeringNumber } from "@/calculators/units";

interface MicroDiagramProps {
  diagram: DiagramPayload;
}

function num(val: number | string | undefined, fallback = 0): number {
  return typeof val === "number" && Number.isFinite(val) ? val : fallback;
}

export function MicroDiagram({ diagram }: MicroDiagramProps) {
  if (diagram.metrics["error"] === 1) {
    return (
      <div className="flex h-44 items-center justify-center rounded-xl border border-vc-border bg-vc-bg/60 p-4 text-xs text-vc-muted">
        Enter valid positive engineering inputs to render live diagram.
      </div>
    );
  }

  switch (diagram.kind) {
    case "beam-udl": {
      const spanRatio = num(diagram.metrics["spanRatio"], 360);
      const deflMm = num(diagram.metrics["deflectionMm"], 5);
      // Scale sag visually between 4px and 38px
      const sag = Math.min(38, Math.max(4, (360 / Math.max(spanRatio, 40)) * 18));
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Deflection Profile</span>
            <span className="font-mono text-vc-cyan tabular-nums">
              δ = {formatEngineeringNumber(deflMm, 2)} mm
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="Beam UDL deflection diagram">
            {/* UDL arrows */}
            {[45, 85, 125, 160, 195, 235, 275].map((x) => (
              <g key={x} stroke="#06B6D4" strokeWidth="1.5" opacity="0.75">
                <line x1={x} y1="18" x2={x} y2="42" />
                <polyline points={`${x - 3},37 ${x},42 ${x + 3},37`} fill="none" />
              </g>
            ))}
            <line x1="35" y1="18" x2="285" y2="18" stroke="#06B6D4" strokeWidth="1.5" opacity="0.75" />
            {/* Undeformed reference */}
            <line x1="35" y1="48" x2="285" y2="48" stroke="#334155" strokeDasharray="4 4" strokeWidth="1.5" />
            {/* Deflected curve */}
            <path
              d={`M 35 48 Q 160 ${48 + sag * 2} 285 48`}
              fill="none"
              stroke="#10B981"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Pin & Roller supports */}
            <polygon points="35,48 25,66 45,66" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
            <circle cx="285" cy="57" r="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="20" y1="68" x2="50" y2="68" stroke="#475569" strokeWidth="2" />
            <line x1="270" y1="68" x2="300" y2="68" stroke="#475569" strokeWidth="2" />
            {/* Mid-span deflection marker */}
            <line x1="160" y1="48" x2="160" y2={48 + sag} stroke="#F59E0B" strokeWidth="1.5" />
            <text x="160" y="106" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="monospace">
              L / δ ≈ {spanRatio >= 9999 ? "∞" : formatEngineeringNumber(spanRatio, 0)}
            </text>
          </svg>
        </div>
      );
    }

    case "voltage-drop": {
      const vSource = num(diagram.metrics["vSource"], 230);
      const vLoad = num(diagram.metrics["vLoad"], 224);
      const pctDrop = num(diagram.metrics["pctDrop"], 2.5);
      const barPct = Math.min(100, (pctDrop / 8) * 100);
      const tone = pctDrop <= 3 ? "#10B981" : pctDrop <= 5 ? "#F59E0B" : "#F43F5E";
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Line Drop & Thresholds</span>
            <span className="font-mono tabular-nums" style={{ color: tone }}>
              {formatEngineeringNumber(pctDrop, 2)}% loss
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="Voltage drop flow diagram">
            {/* Source */}
            <rect x="16" y="20" width="70" height="38" rx="6" fill="#131A2A" stroke="#06B6D4" strokeWidth="1.5" />
            <text x="51" y="36" textAnchor="middle" fill="#94A3B8" fontSize="9">SOURCE</text>
            <text x="51" y="50" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontFamily="monospace">
              {formatEngineeringNumber(vSource, 1)}V
            </text>
            {/* Conductor arrows */}
            <line x1="86" y1="39" x2="230" y2="39" stroke="#06B6D4" strokeWidth="2" strokeDasharray="5 3" />
            <polyline points="224,34 232,39 224,44" fill="none" stroke="#06B6D4" strokeWidth="2" />
            <text x="158" y="31" textAnchor="middle" fill={tone} fontSize="10" fontFamily="monospace">
              −{formatEngineeringNumber(vSource - vLoad, 2)} V
            </text>
            {/* Load */}
            <rect x="234" y="20" width="70" height="38" rx="6" fill="#131A2A" stroke={tone} strokeWidth="1.5" />
            <text x="269" y="36" textAnchor="middle" fill="#94A3B8" fontSize="9">LOAD</text>
            <text x="269" y="50" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontFamily="monospace">
              {formatEngineeringNumber(vLoad, 1)}V
            </text>
            {/* Threshold gauge (0% to 8%) */}
            <rect x="20" y="82" width="280" height="10" rx="5" fill="#1E293B" />
            <rect x="20" y="82" width={(280 * barPct) / 100} height="10" rx="5" fill={tone} />
            {/* 3% and 5% ticks */}
            <line x1={20 + (280 * 3) / 8} y1="77" x2={20 + (280 * 3) / 8} y2="97" stroke="#10B981" strokeWidth="1.5" />
            <text x={20 + (280 * 3) / 8} y="110" textAnchor="middle" fill="#10B981" fontSize="9" fontFamily="monospace">3% NEC</text>
            <line x1={20 + (280 * 5) / 8} y1="77" x2={20 + (280 * 5) / 8} y2="97" stroke="#F59E0B" strokeWidth="1.5" />
            <text x={20 + (280 * 5) / 8} y="110" textAnchor="middle" fill="#F59E0B" fontSize="9" fontFamily="monospace">5% Max</text>
          </svg>
        </div>
      );
    }

    case "reynolds": {
      const re = num(diagram.metrics["re"], 1000);
      const logMin = 2; // 100
      const logMax = 6; // 1,000,000
      const logRe = re > 0 ? Math.log10(re) : logMin;
      const pct = Math.min(100, Math.max(0, ((logRe - logMin) / (logMax - logMin)) * 100));
      const xPos = 20 + (280 * pct) / 100;
      const lamX = 20 + (280 * ((Math.log10(2300) - logMin) / (logMax - logMin)));
      const turbX = 20 + (280 * ((Math.log10(4000) - logMin) / (logMax - logMin)));
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Regime Spectrum (Log Scale)</span>
            <span className="font-mono text-vc-cyan tabular-nums">
              Re = {formatEngineeringNumber(re, 0)}
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="Reynolds flow regime spectrum">
            <rect x="20" y="34" width={lamX - 20} height="16" rx="4" fill="#10B981" opacity="0.35" />
            <rect x={lamX} y="34" width={turbX - lamX} height="16" fill="#F59E0B" opacity="0.45" />
            <rect x={turbX} y="34" width={300 - turbX} height="16" rx="4" fill="#06B6D4" opacity="0.35" />
            <text x="55" y="25" fill="#10B981" fontSize="10" fontFamily="monospace">Laminar</text>
            <text x={(lamX + turbX) / 2} y="25" textAnchor="middle" fill="#F59E0B" fontSize="9" fontFamily="monospace">Trans</text>
            <text x="235" y="25" fill="#06B6D4" fontSize="10" fontFamily="monospace">Turbulent</text>
            {/* Marker */}
            <line x1={xPos} y1="28" x2={xPos} y2="60" stroke="#F8FAFC" strokeWidth="2.5" />
            <circle cx={xPos} cy="42" r="5" fill="#06B6D4" stroke="#F8FAFC" strokeWidth="1.5" />
            {/* Pipe streamlines */}
            <rect x="20" y="74" width="280" height="28" rx="4" fill="#131A2A" stroke="#334155" strokeWidth="1.5" />
            {re <= 2300 ? (
              <g stroke="#10B981" strokeWidth="1.5" opacity="0.85">
                <line x1="30" y1="82" x2="290" y2="82" />
                <line x1="30" y1="88" x2="290" y2="88" />
                <line x1="30" y1="94" x2="290" y2="94" />
              </g>
            ) : (
              <path
                d="M 30 88 Q 55 78 80 88 T 130 88 T 180 88 T 230 88 T 285 88"
                fill="none"
                stroke={re <= 4000 ? "#F59E0B" : "#06B6D4"}
                strokeWidth="2"
              />
            )}
          </svg>
        </div>
      );
    }

    case "three-phase": {
      const p = num(diagram.metrics["p"], 10);
      const q = num(diagram.metrics["q"], 5);
      const s = Math.max(0.001, num(diagram.metrics["s"], 11));
      const phiDeg = num(diagram.metrics["phiDeg"], 25);
      const scale = 180 / s;
      const pLen = Math.max(20, p * scale);
      const qLen = Math.max(6, q * scale * 0.45);
      const x0 = 55;
      const y0 = 94;
      const x1 = x0 + pLen;
      const y1 = y0 - qLen;
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">AC Power Triangle</span>
            <span className="font-mono text-vc-cyan tabular-nums">
              φ = {formatEngineeringNumber(phiDeg, 1)}°
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="Three-phase power triangle">
            <polygon
              points={`${x0},${y0} ${x1},${y0} ${x1},${y1}`}
              fill="#06B6D4"
              fillOpacity="0.1"
            />
            <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="#10B981" strokeWidth="2.5" />
            <line x1={x1} y1={y0} x2={x1} y2={y1} stroke="#F59E0B" strokeWidth="2.5" />
            <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#06B6D4" strokeWidth="2.5" />
            <text x={(x0 + x1) / 2} y={y0 + 14} textAnchor="middle" fill="#10B981" fontSize="10" fontFamily="monospace">
              P = {formatEngineeringNumber(p, 1)} kW
            </text>
            <text x={x1 + 8} y={(y0 + y1) / 2} fill="#F59E0B" fontSize="10" fontFamily="monospace">
              Q={formatEngineeringNumber(q, 1)}
            </text>
            <text x={(x0 + x1) / 2 - 12} y={(y0 + y1) / 2 - 6} textAnchor="middle" fill="#06B6D4" fontSize="10" fontFamily="monospace">
              S = {formatEngineeringNumber(s, 1)} kVA
            </text>
          </svg>
        </div>
      );
    }

    case "slope-grade": {
      const run = Math.max(0.01, num(diagram.metrics["run"], 10));
      const rise = num(diagram.metrics["rise"], 1);
      const angleDeg = num(diagram.metrics["angleDeg"], 5);
      const risePx = Math.min(72, Math.max(6, (rise / run) * 180));
      const yTop = 94 - risePx;
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Grade Profile</span>
            <span className="font-mono text-vc-cyan tabular-nums">
              θ = {formatEngineeringNumber(angleDeg, 2)}°
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="Slope grade right triangle">
            <polygon points={`50,94 250,94 250,${yTop}`} fill="#06B6D4" fillOpacity="0.12" />
            <line x1="50" y1="94" x2="250" y2="94" stroke="#94A3B8" strokeWidth="2" />
            <line x1="250" y1="94" x2="250" y2={yTop} stroke="#F59E0B" strokeWidth="2" />
            <line x1="50" y1="94" x2="250" y2={yTop} stroke="#06B6D4" strokeWidth="2.5" />
            <text x="150" y="110" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
              Run Δx
            </text>
            <text x="260" y={(94 + yTop) / 2 + 3} fill="#F59E0B" fontSize="10" fontFamily="monospace">
              Rise Δy
            </text>
          </svg>
        </div>
      );
    }

    case "mannings-channel": {
      const b = num(diagram.metrics["width"], 1.5);
      const y = num(diagram.metrics["depth"], 0.6);
      const fr = num(diagram.metrics["froude"], 0.7);
      const waterH = Math.min(54, Math.max(14, (y / Math.max(b, 0.2)) * 55));
      const waterTop = 94 - waterH;
      const tone = fr < 0.95 ? "#10B981" : fr <= 1.05 ? "#F59E0B" : "#06B6D4";
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Open-Channel Cross Section</span>
            <span className="font-mono tabular-nums" style={{ color: tone }}>
              Fr = {formatEngineeringNumber(fr, 2)}
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="Manning open channel cross section">
            <rect x="85" y={waterTop} width="150" height={94 - waterTop} fill={tone} fillOpacity="0.22" />
            <line x1="85" y1={waterTop} x2="235" y2={waterTop} stroke={tone} strokeWidth="2" strokeDasharray="5 3" />
            <polyline points="85,28 85,94 235,94 235,28" fill="none" stroke="#94A3B8" strokeWidth="3" />
            <text x="160" y="110" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
              Width b = {formatEngineeringNumber(b, 2)}m | Depth y = {formatEngineeringNumber(y, 2)}m
            </text>
          </svg>
        </div>
      );
    }

    case "bearing-capacity": {
      const B = num(diagram.metrics["width"], 1.5);
      const Df = num(diagram.metrics["depth"], 1.2);
      const qAllow = num(diagram.metrics["qAllow"], 150);
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Terzaghi Strip Footing</span>
            <span className="font-mono text-vc-emerald tabular-nums">
              q_allow = {formatEngineeringNumber(qAllow, 1)} kPa
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="Terzaghi shallow foundation bearing diagram">
            {/* Ground line */}
            <line x1="20" y1="36" x2="300" y2="36" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 3" />
            {/* Column & Footing */}
            <rect x="148" y="14" width="24" height="46" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
            <rect x="108" y="60" width="104" height="16" rx="2" fill="#131A2A" stroke="#06B6D4" strokeWidth="2" />
            {/* Shear failure zone */}
            <path d="M 108 76 Q 78 102 58 76" fill="none" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="3 3" />
            <path d="M 212 76 Q 242 102 262 76" fill="none" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="3 3" />
            <text x="160" y="108" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
              B = {formatEngineeringNumber(B, 2)}m | Df = {formatEngineeringNumber(Df, 2)}m
            </text>
          </svg>
        </div>
      );
    }

    case "section-properties": {
      const h = num(diagram.metrics["h"], 300);
      const bf = num(diagram.metrics["bf"], 150);
      const ixCm4 = num(diagram.metrics["ixCm4"], 8356);
      const boxH = 74;
      const boxW = Math.min(84, Math.max(28, (bf / Math.max(h, 1)) * boxH));
      const x0 = 160 - boxW / 2;
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">I-Section Centroidal Axes</span>
            <span className="font-mono text-vc-cyan tabular-nums">
              Ix = {formatEngineeringNumber(ixCm4, 0)} cm⁴
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="I-beam cross section diagram">
            <line x1="80" y1="54" x2="240" y2="54" stroke="#334155" strokeDasharray="3 3" strokeWidth="1.2" />
            <line x1="160" y1="10" x2="160" y2="98" stroke="#334155" strokeDasharray="3 3" strokeWidth="1.2" />
            {/* Top & Bottom Flange + Web */}
            <rect x={x0} y="17" width={boxW} height="8" fill="#06B6D4" fillOpacity="0.85" />
            <rect x="156" y="25" width="8" height="58" fill="#10B981" fillOpacity="0.85" />
            <rect x={x0} y="83" width={boxW} height="8" fill="#06B6D4" fillOpacity="0.85" />
            <text x="245" y="57" fill="#94A3B8" fontSize="10" fontFamily="monospace">x-x</text>
            <text x="160" y="112" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
              h = {formatEngineeringNumber(h, 0)}mm | bf = {formatEngineeringNumber(bf, 0)}mm
            </text>
          </svg>
        </div>
      );
    }

    case "cantilever-beam": {
      const spanRatio = num(diagram.metrics["spanRatio"], 300);
      const deflMm = num(diagram.metrics["deflectionMm"], 8);
      const tipDrop = Math.min(34, Math.max(5, (240 / Math.max(spanRatio, 40)) * 18));
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Cantilever Overhang Curve</span>
            <span className="font-mono text-vc-cyan tabular-nums">
              δ_tip = {formatEngineeringNumber(deflMm, 2)} mm
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="Cantilever beam deflection diagram">
            {/* Fixed Wall */}
            <rect x="34" y="20" width="12" height="64" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
            {/* Reference line */}
            <line x1="46" y1="44" x2="274" y2="44" stroke="#334155" strokeDasharray="4 4" strokeWidth="1.5" />
            {/* Cantilever curve */}
            <path
              d={`M 46 44 Q 160 44 274 ${44 + tipDrop}`}
              fill="none"
              stroke="#10B981"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Tip point load arrow */}
            <line x1="274" y1="14" x2="274" y2={38 + tipDrop} stroke="#F59E0B" strokeWidth="2" />
            <polyline points={`269,${32 + tipDrop} 274,${39 + tipDrop} 279,${32 + tipDrop}`} fill="none" stroke="#F59E0B" strokeWidth="2" />
            <text x="160" y="108" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
              L / δ ≈ {spanRatio >= 9999 ? "∞" : formatEngineeringNumber(spanRatio, 0)}
            </text>
          </svg>
        </div>
      );
    }

    case "truss-2d": {
      const chordKn = num(diagram.metrics["chordKn"], 22);
      const tieKn = num(diagram.metrics["tieKn"], 20);
      const thetaDeg = num(diagram.metrics["thetaDeg"], 26.6);
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">2D Truss Axial Forces</span>
            <span className="font-mono text-vc-cyan tabular-nums">
              θ = {formatEngineeringNumber(thetaDeg, 1)}°
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="2D truss member force diagram">
            {/* Top chords (Compression - Amber) */}
            <line x1="50" y1="88" x2="160" y2="30" stroke="#F59E0B" strokeWidth="3" />
            <line x1="270" y1="88" x2="160" y2="30" stroke="#F59E0B" strokeWidth="3" />
            {/* Bottom tie (Tension - Cyan) */}
            <line x1="50" y1="88" x2="270" y2="88" stroke="#06B6D4" strokeWidth="3" />
            {/* Apex load arrow */}
            <line x1="160" y1="8" x2="160" y2="26" stroke="#10B981" strokeWidth="2" />
            <polyline points="155,20 160,27 165,20" fill="none" stroke="#10B981" strokeWidth="2" />
            {/* Nodes */}
            <circle cx="50" cy="88" r="4" fill="#F8FAFC" />
            <circle cx="270" cy="88" r="4" fill="#F8FAFC" />
            <circle cx="160" cy="30" r="4" fill="#F8FAFC" />
            <text x="92" y="52" fill="#F59E0B" fontSize="10" fontFamily="monospace">
              C: {formatEngineeringNumber(chordKn, 1)}kN
            </text>
            <text x="160" y="106" textAnchor="middle" fill="#06B6D4" fontSize="10" fontFamily="monospace">
              T: {formatEngineeringNumber(tieKn, 1)} kN
            </text>
          </svg>
        </div>
      );
    }

    case "retaining-wall": {
      const pa = num(diagram.metrics["pa"], 35);
      const fsOt = num(diagram.metrics["fsOverturn"], 2.2);
      const fsSl = num(diagram.metrics["fsSlide"], 1.8);
      const tone = fsOt >= 2.0 && fsSl >= 1.5 ? "#10B981" : fsOt >= 1.5 ? "#F59E0B" : "#F43F5E";
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Rankine Lateral Earth Pressure</span>
            <span className="font-mono tabular-nums" style={{ color: tone }}>
              FS_ot = {formatEngineeringNumber(fsOt, 2)}× | FS_sl = {formatEngineeringNumber(fsSl, 2)}×
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="Retaining wall stability diagram">
            {/* Backfill soil */}
            <rect x="135" y="24" width="145" height="60" fill="#F59E0B" fillOpacity="0.12" />
            {/* Concrete L-wall */}
            <polygon points="85,84 210,84 210,96 85,96" fill="#1E293B" stroke="#06B6D4" strokeWidth="1.8" />
            <rect x="122" y="22" width="14" height="62" fill="#1E293B" stroke="#06B6D4" strokeWidth="1.8" />
            {/* Active pressure triangle */}
            <polygon points="136,24 176,84 136,84" fill="#F59E0B" fillOpacity="0.28" stroke="#F59E0B" strokeWidth="1.2" />
            <text x="236" y="54" fill="#F59E0B" fontSize="10" fontFamily="monospace">
              Pa = {formatEngineeringNumber(pa, 1)} kN/m
            </text>
          </svg>
        </div>
      );
    }

    case "staircase-design": {
      const pitchDeg = num(diagram.metrics["pitchDeg"], 32);
      const blondelMm = num(diagram.metrics["blondelMm"], 625);
      const tone = blondelMm >= 600 && blondelMm <= 640 ? "#10B981" : "#06B6D4";
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Stair Flight Profile</span>
            <span className="font-mono tabular-nums" style={{ color: tone }}>
              2R+T = {formatEngineeringNumber(blondelMm, 0)} mm ({formatEngineeringNumber(pitchDeg, 1)}°)
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="Staircase step geometry diagram">
            <polyline
              points="55,94 55,80 85,80 85,66 115,66 115,52 145,52 145,38 175,38 175,24 205,24"
              fill="none"
              stroke="#06B6D4"
              strokeWidth="2.5"
            />
            <line x1="55" y1="104" x2="225" y2="28" stroke="#10B981" strokeWidth="2.5" />
            <line x1="55" y1="104" x2="255" y2="104" stroke="#334155" strokeDasharray="4 3" strokeWidth="1.5" />
            <text x="235" y="100" fill="#94A3B8" fontSize="10" fontFamily="monospace">
              θ = {formatEngineeringNumber(pitchDeg, 1)}°
            </text>
          </svg>
        </div>
      );
    }

    case "pad-footing": {
      const b = num(diagram.metrics["B"], 2.2);
      const hMm = num(diagram.metrics["hMm"], 450);
      const ratio = num(diagram.metrics["punchRatio"], 60);
      const tone = ratio > 100 ? "#F43F5E" : ratio > 85 ? "#F59E0B" : "#10B981";
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Pad Footing Section</span>
            <span className="font-mono tabular-nums" style={{ color: tone }}>
              Punching = {formatEngineeringNumber(ratio, 1)}%
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="Isolated pad footing diagram">
            <rect x="138" y="14" width="44" height="44" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
            <rect x="65" y="58" width="190" height="32" fill="#0F172A" stroke={tone} strokeWidth="2" />
            <line x1="160" y1="2" x2="160" y2="14" stroke="#06B6D4" strokeWidth="2" />
            <polyline points="155,9 160,14 165,9" fill="none" stroke="#06B6D4" strokeWidth="2" />
            <line x1="45" y1="90" x2="275" y2="90" stroke="#334155" strokeDasharray="4 3" strokeWidth="1.5" />
            <text x="160" y="109" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
              B = {formatEngineeringNumber(b, 2)} m | h = {formatEngineeringNumber(hMm, 0)} mm
            </text>
          </svg>
        </div>
      );
    }

    case "column-axial": {
      const util = num(diagram.metrics["utilization"], 70);
      const slenderness = num(diagram.metrics["slenderness"], 29);
      const tone = util > 100 ? "#F43F5E" : slenderness > 34 ? "#F59E0B" : "#10B981";
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">RC Column Capacity</span>
            <span className="font-mono tabular-nums" style={{ color: tone }}>
              Pu/φPn = {formatEngineeringNumber(util, 1)}% | λ = {formatEngineeringNumber(slenderness, 1)}
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="RC column cross section and load diagram">
            <rect x="120" y="20" width="80" height="80" rx="4" fill="#1E293B" stroke={tone} strokeWidth="2" />
            <rect x="128" y="28" width="64" height="64" fill="none" stroke="#475569" strokeDasharray="3 2" strokeWidth="1.2" />
            {[
              [132, 32],
              [160, 32],
              [188, 32],
              [132, 88],
              [160, 88],
              [188, 88],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="3.5" fill="#06B6D4" />
            ))}
          </svg>
        </div>
      );
    }

    case "slab-design": {
      const lShort = num(diagram.metrics["lShort"], 4.2);
      const lLong = num(diagram.metrics["lLong"], 5.4);
      const beta = num(diagram.metrics["beta"], 1.29);
      const hMm = num(diagram.metrics["hMm"], 150);
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Slab Panel Aspect</span>
            <span className="font-mono text-vc-cyan tabular-nums">
              β = {formatEngineeringNumber(beta, 2)} ({beta <= 2 ? "Two-Way" : "One-Way"})
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="Slab panel aspect ratio diagram">
            <rect x="75" y="18" width="170" height="72" fill="#0F172A" stroke="#06B6D4" strokeWidth="2" />
            <line x1="75" y1="54" x2="245" y2="54" stroke="#10B981" strokeDasharray="4 3" strokeWidth="1.5" />
            {beta <= 2 && (
              <line x1="160" y1="18" x2="160" y2="90" stroke="#10B981" strokeDasharray="4 3" strokeWidth="1.5" />
            )}
            <text x="160" y="109" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
              {formatEngineeringNumber(lShort, 2)}m × {formatEngineeringNumber(lLong, 2)}m | h = {formatEngineeringNumber(hMm, 0)} mm
            </text>
          </svg>
        </div>
      );
    }

    case "pipe-culvert-flow": {
      const fillPct = Math.min(100, Math.max(5, num(diagram.metrics["fillPct"], 75)));
      const vel = num(diagram.metrics["velocity"], 1.5);
      const tone = vel < 0.75 ? "#F59E0B" : vel > 3.5 ? "#F43F5E" : "#10B981";
      const cy = 58;
      const r = 36;
      const waterTop = cy + r - (2 * r * fillPct) / 100;
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Pipe Fill Section</span>
            <span className="font-mono tabular-nums" style={{ color: tone }}>
              y/D = {formatEngineeringNumber(fillPct, 0)}% | V = {formatEngineeringNumber(vel, 2)} m/s
            </span>
          </div>
          <svg viewBox="0 0 320 120" className="h-36 w-full" aria-label="Circular pipe fill diagram">
            <defs>
              <clipPath id="pipeClip">
                <circle cx="160" cy={cy} r={r} />
              </clipPath>
            </defs>
            <rect
              x={160 - r}
              y={waterTop}
              width={r * 2}
              height={r * 2}
              fill="#06B6D4"
              opacity="0.35"
              clipPath="url(#pipeClip)"
            />
            <circle cx="160" cy={cy} r={r} fill="none" stroke="#94A3B8" strokeWidth="2.5" />
            <line x1="124" y1={waterTop} x2="196" y2={waterTop} stroke={tone} strokeWidth="2" clipPath="url(#pipeClip)" />
          </svg>
        </div>
      );
    }

    case "cable-breaker-sizing": {
      const cableMm2 = num(diagram.metrics["cableMm2"], 2.5);
      const breakerA = num(diagram.metrics["breakerA"], 20);
      const util = Math.min(100, num(diagram.metrics["utilizationPct"], 70));
      const tone = util > 95 ? "#E11D48" : util > 80 ? "#D97706" : "#0F8A5F";
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Cable &amp; MCB Breaker</span>
            <span className="font-mono tabular-nums" style={{ color: tone }}>
              C{breakerA} · {cableMm2} mm² ({formatEngineeringNumber(util, 0)}% load)
            </span>
          </div>
          <svg viewBox="0 0 320 110" className="h-32 w-full" aria-label="Animated cable and MCB breaker diagram">
            <rect x="20" y="42" width="110" height="22" rx="4" fill="#DC2626" opacity="0.85" />
            <rect x="130" y="46" width="24" height="14" fill="#D97706" />
            <motion.circle
              cx="45"
              cy="53"
              r="3.5"
              fill="#FEF08A"
              animate={{ cx: [35, 148] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
            />
            <rect x="175" y="18" width="54" height="72" rx="6" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
            <motion.rect
              x="190"
              y="42"
              width="24"
              height="18"
              rx="3"
              fill={tone}
              initial={{ y: 50 }}
              animate={{ y: 40 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            />
            <text x="202" y="33" textAnchor="middle" fill="#334155" fontSize="10" fontFamily="monospace" fontWeight="bold">
              C{breakerA}
            </text>
            <text x="275" y="57" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">
              {cableMm2} mm²
            </text>
          </svg>
        </div>
      );
    }

    case "lux-intensity": {
      const lux = num(diagram.metrics["realisticLux"], 224);
      const count = Math.min(6, Math.max(1, Math.round(num(diagram.metrics["N"], 4))));
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Room Illuminance Profile</span>
            <span className="font-mono text-vc-cyan tabular-nums">
              {formatEngineeringNumber(lux, 0)} lx ({count} lights)
            </span>
          </div>
          <svg viewBox="0 0 320 110" className="h-32 w-full" aria-label="Animated room lux lighting diagram">
            <line x1="25" y1="16" x2="295" y2="16" stroke="#475569" strokeWidth="2" />
            <line x1="25" y1="92" x2="295" y2="92" stroke="#94A3B8" strokeWidth="1.5" />
            {Array.from({ length: count }).map((_, i) => {
              const cx = 55 + (i * 210) / Math.max(1, count - 1 || 1);
              return (
                <g key={i}>
                  <motion.polygon
                    points={`${cx},22 ${cx - 28},92 ${cx + 28},92`}
                    fill="#FDE047"
                    animate={{ opacity: [0.22, 0.42, 0.22] }}
                    transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.2 }}
                  />
                  <circle cx={cx} cy="20" r="6" fill="#FACC15" stroke="#A16207" strokeWidth="1.2" />
                </g>
              );
            })}
          </svg>
        </div>
      );
    }

    case "pipe-diameter-sizing":
    case "globe-valve-loss": {
      const vel = num(diagram.metrics["v"] ?? diagram.metrics["velocity"], 2.0);
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Hydraulic Pipe Stream</span>
            <span className="font-mono text-vc-cyan tabular-nums">
              V = {formatEngineeringNumber(vel, 2)} m/s
            </span>
          </div>
          <svg viewBox="0 0 320 110" className="h-32 w-full" aria-label="Animated pipe flow diagram">
            <rect x="25" y="34" width="270" height="42" rx="6" fill="#E0F2FE" stroke="#475569" strokeWidth="2" />
            {[0, 1, 2, 3].map((i) => (
              <motion.path
                key={i}
                d="M 0 55 L 24 55 M 18 49 L 24 55 L 18 61"
                fill="none"
                stroke="#0284C7"
                strokeWidth="2.2"
                strokeLinecap="round"
                animate={{ x: [40 + i * 55, 95 + i * 55] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
              />
            ))}
          </svg>
        </div>
      );
    }

    case "hvac-delta-t":
    case "ahu-static-pressure":
    case "hvac-room-cfm": {
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">HVAC Airflow &amp; Coil Split</span>
            <span className="font-mono text-vc-emerald">ACTIVE FLOW</span>
          </div>
          <svg viewBox="0 0 320 110" className="h-32 w-full" aria-label="Animated HVAC coil airflow diagram">
            <rect x="115" y="20" width="90" height="70" rx="8" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
            {[135, 150, 165, 180].map((x) => (
              <line key={x} x1={x} y1="30" x2={x} y2="80" stroke="#38BDF8" strokeWidth="2" />
            ))}
            <motion.path
              d="M 30 55 L 95 55 M 86 48 L 95 55 L 86 62"
              fill="none"
              stroke="#EA580C"
              strokeWidth="3"
              strokeLinecap="round"
              animate={{ x: [0, 10, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.path
              d="M 220 55 L 285 55 M 276 48 L 285 55 L 276 62"
              fill="none"
              stroke="#0284C7"
              strokeWidth="3"
              strokeLinecap="round"
              animate={{ x: [0, 10, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
            />
          </svg>
        </div>
      );
    }

    case "combined-gas-law": {
      const ratio = num(diagram.metrics["ratio"], 0.6);
      const pistonY = Math.min(62, Math.max(20, 48 / Math.max(0.4, Math.min(2, ratio))));
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Gas Piston Chamber</span>
            <span className="font-mono text-vc-cyan tabular-nums">
              V₂/V₁ = {formatEngineeringNumber(ratio, 2)}×
            </span>
          </div>
          <svg viewBox="0 0 320 110" className="h-32 w-full" aria-label="Animated gas piston diagram">
            <rect x="115" y="18" width="90" height="78" rx="4" fill="#E0F2FE" stroke="#475569" strokeWidth="2" />
            <motion.rect
              x="118"
              width="84"
              height="8"
              rx="2"
              fill="#64748B"
              animate={{ y: pistonY }}
              transition={{ type: "spring", stiffness: 220, damping: 22 }}
            />
            {(
              [
                [140, 80],
                [160, 74],
                [180, 82],
              ] as const
            ).map(([cx, cy], idx) => (
              <motion.circle
                key={idx}
                cx={cx}
                cy={cy}
                r="3.5"
                fill="#0B5D41"
                animate={{ cy: [cy, cy - 6, cy] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: idx * 0.25 }}
              />
            ))}
          </svg>
        </div>
      );
    }

    case "sprinkler-hydraulic":
    case "civil-physics-bernoulli": {
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Hydraulic Discharge Profile</span>
            <span className="font-mono text-vc-cyan">LIVE HEAD</span>
          </div>
          <svg viewBox="0 0 320 110" className="h-32 w-full" aria-label="Animated hydraulic discharge diagram">
            <rect x="148" y="12" width="24" height="12" rx="2" fill="#64748B" />
            <line x1="136" y1="28" x2="184" y2="28" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
            {[140, 152, 168, 180].map((x, idx) => (
              <motion.line
                key={x}
                x1={x}
                y1="32"
                x2={x + (idx - 1.5) * 18}
                y2="90"
                stroke="#0284C7"
                strokeWidth="2"
                strokeDasharray="5 5"
                animate={{ strokeDashoffset: [0, -20] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
              />
            ))}
          </svg>
        </div>
      );
    }

    case "standard-time": {
      const ts = num(diagram.metrics["ts"], 2.53);
      const uph = num(diagram.metrics["unitsPerHour"], 23.7);
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Stopwatch Time Study</span>
            <span className="font-mono text-vc-cyan tabular-nums">
              Ts = {formatEngineeringNumber(ts, 2)} min ({formatEngineeringNumber(uph, 1)}/hr)
            </span>
          </div>
          <svg viewBox="0 0 320 110" className="h-32 w-full" aria-label="Animated standard time stopwatch diagram">
            <circle cx="160" cy="56" r="34" fill="#ECFDF5" stroke="#0B5D41" strokeWidth="2.2" />
            <motion.line
              x1="160"
              y1="56"
              x2="160"
              y2="28"
              stroke="#0B5D41"
              strokeWidth="2.5"
              strokeLinecap="round"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              style={{ originX: "160px", originY: "56px" }}
            />
            <circle cx="160" cy="56" r="3.5" fill="#D97706" />
          </svg>
        </div>
      );
    }

    case "eoq-inventory": {
      const eoq = num(diagram.metrics["eoq"], 2000);
      const rop = num(diagram.metrics["rop"], 287);
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">EOQ Inventory Sawtooth</span>
            <span className="font-mono text-vc-cyan tabular-nums">
              EOQ = {formatEngineeringNumber(eoq, 0)} | ROP = {formatEngineeringNumber(rop, 0)}
            </span>
          </div>
          <svg viewBox="0 0 320 110" className="h-32 w-full" aria-label="Animated EOQ inventory sawtooth diagram">
            <line x1="28" y1="88" x2="292" y2="88" stroke="#64748B" strokeWidth="1.5" />
            <line x1="28" y1="16" x2="28" y2="88" stroke="#64748B" strokeWidth="1.5" />
            <line x1="28" y1="68" x2="292" y2="68" stroke="#D97706" strokeDasharray="4 3" strokeWidth="1.4" />
            <motion.polyline
              points="32,24 114,74 114,24 196,74 196,24 278,74"
              fill="none"
              stroke="#0B5D41"
              strokeWidth="2.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 0.7 }}
            />
          </svg>
        </div>
      );
    }

    default: {
      // Clean universal engineering telemetry bar for ohms-law, shaft-torque, pump-hydraulic, concrete-mix, converter
      const entries = Object.entries(diagram.metrics).slice(0, 4);
      return (
        <div className="rounded-xl border border-vc-border bg-vc-bg/60 p-4">
          <div className="mb-3 flex items-center justify-between text-[11px] text-vc-muted">
            <span className="uppercase tracking-wider">Live Telemetry Vector</span>
            <span className="font-mono text-vc-emerald">ACTIVE</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {entries.map(([k, v]) => (
              <div
                key={k}
                className="rounded-lg border border-vc-border bg-vc-surface px-3 py-2"
              >
                <div className="text-[10px] uppercase tracking-wider text-vc-muted">
                  {k}
                </div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-vc-cyan tabular-nums">
                  {typeof v === "number" ? formatEngineeringNumber(v, 2) : v}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }
  }
}
