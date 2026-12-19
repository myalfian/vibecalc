"use client";

import React from "react";
import type { CalculatorCategory } from "@/calculators/types";

interface CalculatorTileIconProps {
  slug: string;
  category: CalculatorCategory;
}

export function CalculatorTileIcon({ slug, category }: CalculatorTileIconProps) {
  // Custom isometric / technical SVG illustrations inspired by CivilCalc Pro & CivilMath
  switch (slug) {
    case "concrete-mix":
    case "slab-design":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <polygon points="10,30 44,16 70,26 36,42" fill="#D4D8D5" stroke="#475569" strokeWidth="1.3" strokeLinejoin="round" />
          <polygon points="10,30 36,42 36,49 10,37" fill="#AEB5B0" stroke="#475569" strokeWidth="1.3" strokeLinejoin="round" />
          <polygon points="36,42 70,26 70,33 36,49" fill="#949C97" stroke="#475569" strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="32" cy="28" r="1.1" fill="#475569" />
          <circle cx="48" cy="25" r="1.1" fill="#475569" />
          <circle cx="41" cy="33" r="1.1" fill="#475569" />
        </svg>
      );

    case "staircase-design":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <rect x="16" y="10" width="48" height="40" fill="#E5E7EB" stroke="#475569" strokeWidth="1.3" />
          {[16, 23, 30, 37].map((x) => (
            <line key={x} x1={x} y1="10" x2={x} y2="30" stroke="#64748B" strokeWidth="1" />
          ))}
          {[30, 37, 44].map((y) => (
            <line key={y} x1="40" y1={y} x2="64" y2={y} stroke="#64748B" strokeWidth="1" />
          ))}
          <line x1="16" y1="30" x2="64" y2="30" stroke="#475569" strokeWidth="1.2" />
          <line x1="40" y1="10" x2="40" y2="50" stroke="#475569" strokeWidth="1.2" />
          <path d="M 20 20 L 52 20 L 52 44" fill="none" stroke="#0B5D41" strokeWidth="1.6" />
          <polyline points="49,41 52,44 55,41" fill="none" stroke="#0B5D41" strokeWidth="1.6" />
        </svg>
      );

    case "brickwork-masonry":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <polygon points="12,18 50,12 66,18 28,25" fill="#C26A4A" stroke="#475569" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="12,18 28,25 28,48 12,41" fill="#A65338" stroke="#475569" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="28,25 66,18 66,41 28,48" fill="#B85D40" stroke="#475569" strokeWidth="1.2" strokeLinejoin="round" />
          <line x1="28" y1="32" x2="66" y2="25" stroke="#F1F5F9" strokeWidth="1" />
          <line x1="28" y1="40" x2="66" y2="33" stroke="#F1F5F9" strokeWidth="1" />
          <line x1="41" y1="23" x2="41" y2="30" stroke="#F1F5F9" strokeWidth="1" />
          <line x1="54" y1="20" x2="54" y2="27" stroke="#F1F5F9" strokeWidth="1" />
          <line x1="47" y1="29" x2="47" y2="36" stroke="#F1F5F9" strokeWidth="1" />
        </svg>
      );

    case "plaster-mortar":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <polygon points="14,18 52,12 66,18 28,24" fill="#F1EFEA" stroke="#475569" strokeWidth="1.2" />
          <polygon points="14,18 28,24 28,47 14,41" fill="#C97B59" stroke="#475569" strokeWidth="1.2" />
          <polygon points="28,24 66,18 66,41 28,47" fill="#F8F7F4" stroke="#475569" strokeWidth="1.2" />
          <polygon points="44,30 58,27 61,35 47,38" fill="#94A3B8" stroke="#334155" strokeWidth="1.1" />
          <line x1="52" y1="32" x2="55" y2="25" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "paint-coverage":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <rect x="14" y="14" width="46" height="32" fill="#F8FAFC" stroke="#475569" strokeWidth="1.3" />
          <rect x="14" y="14" width="32" height="32" fill="#BFDBFE" stroke="#475569" strokeWidth="1.1" />
          <rect x="40" y="18" width="16" height="7" rx="2" fill="#E2E8F0" stroke="#334155" strokeWidth="1.2" />
          <path d="M 56 21 L 62 21 L 62 34 L 58 34 L 58 43" fill="none" stroke="#475569" strokeWidth="1.5" />
          <rect x="55" y="40" width="6" height="10" rx="1.5" fill="#92400E" />
        </svg>
      );

    case "tile-flooring":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <polygon points="10,32 42,16 70,28 38,45" fill="#E7E5E4" stroke="#475569" strokeWidth="1.3" strokeLinejoin="round" />
          <line x1="21" y1="26.5" x2="49" y2="39.5" stroke="#64748B" strokeWidth="1.1" />
          <line x1="31.5" y1="21.2" x2="59.5" y2="34.2" stroke="#64748B" strokeWidth="1.1" />
          <line x1="20" y1="36.5" x2="52" y2="20.5" stroke="#64748B" strokeWidth="1.1" />
          <line x1="29" y1="41" x2="61" y2="25" stroke="#64748B" strokeWidth="1.1" />
        </svg>
      );

    case "formwork-area":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <polygon points="16,12 28,12 28,46 16,46" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
          <polygon points="28,22 64,18 64,34 28,38" fill="#D99B52" stroke="#475569" strokeWidth="1.2" />
          <line x1="36" y1="21" x2="36" y2="37" stroke="#78350F" strokeWidth="1.2" />
          <line x1="48" y1="20" x2="48" y2="36" stroke="#78350F" strokeWidth="1.2" />
          <line x1="60" y1="19" x2="60" y2="35" stroke="#78350F" strokeWidth="1.2" />
        </svg>
      );

    case "beam-udl":
    case "cantilever-beam":
    case "section-properties":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <polygon points="14,22 48,14 66,18 32,27" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="14,22 32,27 32,31 25,29 25,40 32,42 32,46 14,41 14,37 21,39 21,28 14,26" fill="#64748B" stroke="#334155" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="32,27 66,18 66,22 59,24 59,35 66,33 66,37 32,46 32,42 39,40 39,29 32,31" fill="#CBD5E1" stroke="#334155" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );

    case "pad-footing":
    case "bearing-capacity":
    case "column-axial":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <rect x="33" y="10" width="14" height="20" fill="#CBD5E1" stroke="#334155" strokeWidth="1.3" />
          <polygon points="14,34 40,26 66,34 40,42" fill="#E2E8F0" stroke="#334155" strokeWidth="1.3" strokeLinejoin="round" />
          <polygon points="14,34 40,42 40,49 14,41" fill="#94A3B8" stroke="#334155" strokeWidth="1.3" strokeLinejoin="round" />
          <polygon points="40,42 66,34 66,41 40,49" fill="#64748B" stroke="#334155" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
      );

    case "truss-2d":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <polygon points="10,42 40,16 70,42" fill="#E2E8F0" stroke="#334155" strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="40" y1="16" x2="40" y2="42" stroke="#0B5D41" strokeWidth="1.4" />
          <line x1="25" y1="29" x2="40" y2="42" stroke="#475569" strokeWidth="1.3" />
          <line x1="55" y1="29" x2="40" y2="42" stroke="#475569" strokeWidth="1.3" />
        </svg>
      );

    case "pipe-culvert-flow":
    case "mannings-channel":
    case "stormwater-runoff":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <circle cx="40" cy="30" r="17" fill="#E0F2FE" stroke="#334155" strokeWidth="1.5" />
          <path d="M 24 33 Q 40 37 56 33 A 17 17 0 0 1 24 33 Z" fill="#38BDF8" opacity="0.7" />
          <circle cx="40" cy="30" r="17" fill="none" stroke="#334155" strokeWidth="1.5" />
        </svg>
      );

    case "asphalt-paving":
    case "slope-grade":
    case "earthwork-excavation":
    case "retaining-wall":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <polygon points="10,36 44,18 70,28 36,46" fill="#475569" stroke="#1E293B" strokeWidth="1.3" strokeLinejoin="round" />
          <polygon points="10,36 36,46 36,51 10,41" fill="#334155" stroke="#1E293B" strokeWidth="1.3" strokeLinejoin="round" />
          <polygon points="36,46 70,28 70,33 36,51" fill="#1E293B" stroke="#0F172A" strokeWidth="1.3" strokeLinejoin="round" />
          <line x1="25" y1="34" x2="55" y2="23" stroke="#FBBF24" strokeDasharray="4 3" strokeWidth="1.5" />
        </svg>
      );

    case "cable-breaker-sizing":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <rect x="14" y="24" width="22" height="10" rx="2" fill="#EF4444" stroke="#334155" strokeWidth="1.2" />
          <rect x="36" y="26" width="8" height="6" fill="#D97706" stroke="#334155" strokeWidth="1" />
          <rect x="48" y="13" width="20" height="34" rx="2.5" fill="#F8FAFC" stroke="#334155" strokeWidth="1.3" />
          <rect x="53" y="25" width="10" height="10" rx="1.5" fill="#2563EB" />
          <line x1="53" y1="19" x2="63" y2="19" stroke="#64748B" strokeWidth="1.4" />
        </svg>
      );

    case "lux-intensity":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <polygon points="40,22 18,48 62,48" fill="#FEF08A" opacity="0.55" />
          <circle cx="40" cy="22" r="9" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.4" />
          <rect x="36" y="30" width="8" height="5" rx="1" fill="#94A3B8" stroke="#475569" strokeWidth="1" />
          <line x1="25" y1="16" x2="29" y2="19" stroke="#EAB308" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="55" y1="16" x2="51" y2="19" stroke="#EAB308" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case "pipe-diameter-sizing":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <rect x="14" y="21" width="52" height="18" rx="3" fill="#BAE6FD" stroke="#334155" strokeWidth="1.3" />
          <ellipse cx="14" cy="30" rx="4" ry="9" fill="#E0F2FE" stroke="#334155" strokeWidth="1.3" />
          <path d="M 24 30 L 34 30 M 31 27 L 34 30 L 31 33" fill="none" stroke="#0284C7" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M 44 30 L 54 30 M 51 27 L 54 30 L 51 33" fill="none" stroke="#0284C7" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case "hvac-delta-t":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <rect x="30" y="16" width="20" height="28" rx="3" fill="#F8FAFC" stroke="#334155" strokeWidth="1.4" />
          <line x1="36" y1="21" x2="36" y2="39" stroke="#3B82F6" strokeWidth="1.4" />
          <line x1="40" y1="21" x2="40" y2="39" stroke="#3B82F6" strokeWidth="1.4" />
          <line x1="44" y1="21" x2="44" y2="39" stroke="#3B82F6" strokeWidth="1.4" />
          <path d="M 10 30 L 26 30 M 22 26 L 26 30 L 22 34" fill="none" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" />
          <path d="M 54 30 L 70 30 M 66 26 L 70 30 L 66 34" fill="none" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case "combined-gas-law":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <rect x="24" y="14" width="32" height="34" rx="2" fill="#E0F2FE" stroke="#334155" strokeWidth="1.4" />
          <rect x="26" y="23" width="28" height="5" fill="#94A3B8" stroke="#334155" strokeWidth="1.1" />
          <line x1="40" y1="9" x2="40" y2="23" stroke="#475569" strokeWidth="2.5" />
          <circle cx="33" cy="36" r="2" fill="#0B5D41" />
          <circle cx="44" cy="40" r="2" fill="#0284C7" />
          <circle cx="48" cy="34" r="2" fill="#EA580C" />
        </svg>
      );

    case "ahu-static-pressure":
    case "hvac-room-cfm":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <rect x="14" y="18" width="52" height="22" rx="3" fill="#E2E8F0" stroke="#334155" strokeWidth="1.3" />
          <rect x="22" y="22" width="12" height="14" fill="#F8FAFC" stroke="#64748B" strokeWidth="1" />
          <circle cx="52" cy="29" r="7" fill="#FFFFFF" stroke="#0B5D41" strokeWidth="1.5" />
          <circle cx="52" cy="29" r="2.5" fill="#0B5D41" />
          <path d="M 32 45 L 32 52 M 40 45 L 40 52 M 48 45 L 48 52" stroke="#0284C7" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case "sprinkler-hydraulic":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <rect x="35" y="10" width="10" height="8" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
          <line x1="30" y1="24" x2="50" y2="24" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
          <path d="M 34 28 L 22 46 M 40 28 L 40 48 M 46 28 L 58 46" stroke="#0284C7" strokeDasharray="3 3" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "globe-valve-loss":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <line x1="28" y1="12" x2="52" y2="12" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="40" y1="12" x2="40" y2="26" stroke="#475569" strokeWidth="2.5" />
          <circle cx="40" cy="34" r="12" fill="#BAE6FD" stroke="#334155" strokeWidth="1.4" />
          <rect x="14" y="28" width="14" height="12" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
          <rect x="52" y="28" width="14" height="12" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
        </svg>
      );

    case "civil-physics-bernoulli":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <rect x="16" y="14" width="28" height="34" fill="#E0F2FE" stroke="#334155" strokeWidth="1.4" />
          <rect x="17" y="24" width="26" height="23" fill="#38BDF8" opacity="0.55" />
          <path d="M 44 38 Q 56 38 64 49" fill="none" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "standard-time":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <circle cx="40" cy="32" r="16" fill="#ECFDF5" stroke="#0B5D41" strokeWidth="1.6" />
          <rect x="36" y="10" width="8" height="5" rx="1" fill="#475569" />
          <line x1="40" y1="32" x2="40" y2="21" stroke="#0B5D41" strokeWidth="2" strokeLinecap="round" />
          <line x1="40" y1="32" x2="49" y2="35" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "eoq-inventory":
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <line x1="14" y1="46" x2="66" y2="46" stroke="#475569" strokeWidth="1.4" />
          <line x1="14" y1="14" x2="14" y2="46" stroke="#475569" strokeWidth="1.4" />
          <polyline points="16,18 38,40 38,18 62,40" fill="none" stroke="#0B5D41" strokeWidth="2" />
        </svg>
      );

    default:
      if (category === "electrical") {
        return (
          <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
            <circle cx="40" cy="30" r="17" fill="#ECFDF5" stroke="#0B5D41" strokeWidth="1.4" />
            <polygon points="42,17 31,32 39,32 37,43 49,28 41,28" fill="#0F8A5F" stroke="#0B5D41" strokeWidth="1" strokeLinejoin="round" />
          </svg>
        );
      }
      if (category === "mechanical") {
        return (
          <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
            <circle cx="40" cy="30" r="15" fill="#E2E8F0" stroke="#334155" strokeWidth="1.5" />
            <circle cx="40" cy="30" r="6" fill="#FFFFFF" stroke="#0B5D41" strokeWidth="1.8" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <line
                key={deg}
                x1="40"
                y1="30"
                x2={40 + 19 * Math.cos((deg * Math.PI) / 180)}
                y2={30 + 19 * Math.sin((deg * Math.PI) / 180)}
                stroke="#475569"
                strokeWidth="3"
                strokeLinecap="round"
              />
            ))}
            <circle cx="40" cy="30" r="12" fill="#FFFFFF" stroke="#334155" strokeWidth="1.2" />
            <circle cx="40" cy="30" r="5" fill="#0B5D41" />
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 80 60" className="h-14 w-20" aria-hidden="true">
          <rect x="16" y="16" width="48" height="28" rx="6" fill="#E2E8F0" stroke="#334155" strokeWidth="1.4" />
          <path d="M 28 26 L 52 26 M 47 22 L 52 26 L 47 30" fill="none" stroke="#0B5D41" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 52 35 L 28 35 M 33 31 L 28 35 L 33 39" fill="none" stroke="#0F8A5F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
