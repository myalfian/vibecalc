import React from "react";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 32, className = "" }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="VibeCalc Logo"
    >
      <defs>
        <linearGradient id="vc-v-grad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="55%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
        <linearGradient id="vc-wave-grad" x1="4" y1="34" x2="60" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>
      {/* Geometric V */}
      <path
        d="M11 12H21.5L32 39.5L42.5 12H53L36.5 52H27.5L11 12Z"
        stroke="url(#vc-v-grad)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        fill="#131A2A"
      />
      {/* Oscillation Pulse */}
      <path
        d="M4 34H12.5C15 34 16 26.5 18.5 26.5C21 26.5 22 39.5 25 39.5C28 39.5 29.5 21 32.5 21C35.5 21 37 42.5 40 42.5C43 42.5 44.5 27.5 47.5 27.5C50 27.5 51 34 53.5 34H60"
        stroke="url(#vc-wave-grad)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
