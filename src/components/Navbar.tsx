"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Command, Search } from "lucide-react";
import { motion } from "motion/react";
import { snappySpring } from "@/lib/motion";
import { BrandLogo } from "./BrandLogo";
import { useCommandPalette } from "./CommandPalette";

const NAV_LINKS = [
  { key: "civil", label: "Civil & RCC", href: "/?category=civil" },
  { key: "electrical", label: "Electrical", href: "/?category=electrical" },
  { key: "mechanical", label: "Mechanical", href: "/?category=mechanical" },
  { key: "converters", label: "Converters", href: "/?category=converters" },
  { key: "guides", label: "Papers & Posters", href: "/guides" },
];

function DesktopNavLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCategory = pathname === "/" ? searchParams.get("category") : null;

  return (
    <nav className="hidden items-center gap-1 text-xs font-medium text-vc-muted md:flex">
      {NAV_LINKS.map((item) => {
        const isActive =
          item.key === "guides"
            ? pathname.startsWith("/guides")
            : activeCategory === item.key;
        return (
          <Link
            key={item.key}
            href={item.href}
            className={`relative rounded-full px-3 py-1.5 transition-colors ${
              isActive ? "text-vc-cyan font-semibold" : "hover:text-vc-cyan"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="active-nav"
                transition={snappySpring}
                className="absolute inset-0 z-0 rounded-full bg-vc-mint/80"
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function Navbar() {
  const { openPalette } = useCommandPalette();

  return (
    <header className="sticky top-0 z-40 border-b border-vc-border bg-vc-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-5">
          <Link href="/" className="group flex items-center gap-2.5">
            <motion.div
              whileHover={{ scale: 1.05, rotate: -3 }}
              whileTap={{ scale: 0.95 }}
              transition={snappySpring}
            >
              <BrandLogo size={28} />
            </motion.div>
            <div className="flex flex-col leading-none">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-vc-muted">
                CivilMath × VibeCalc
              </span>
              <span className="text-base font-bold tracking-tight text-vc-cyan transition-colors group-hover:text-vc-emerald">
                Calculators
              </span>
            </div>
          </Link>

          <Suspense fallback={null}>
            <DesktopNavLinks />
          </Suspense>
        </div>

        <div className="flex items-center gap-2.5">
          <motion.button
            type="button"
            onClick={openPalette}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={snappySpring}
            className="flex items-center gap-2.5 rounded-full border border-vc-border bg-vc-bg px-3.5 py-1.5 text-xs text-vc-muted transition-colors hover:border-vc-cyan/50 hover:text-vc-text"
          >
            <Search className="h-3.5 w-3.5 text-vc-cyan" />
            <span className="hidden sm:inline">Search calculators...</span>
            <span className="sm:hidden">Search</span>
            <kbd className="inline-flex items-center gap-0.5 rounded-full border border-vc-border bg-vc-surface px-1.5 py-0.5 font-mono text-[10px] text-vc-cyan">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </motion.button>
        </div>
      </div>
    </header>
  );
}
