"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BookOpen,
  Bookmark,
  Calculator,
  Home,
  Search,
} from "lucide-react";
import { motion } from "motion/react";
import { snappySpring } from "@/lib/motion";
import { useCommandPalette } from "./CommandPalette";

function BottomNavInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { openPalette } = useCommandPalette();

  const view = searchParams.get("view");

  const activeTab = pathname.startsWith("/calc/")
    ? "studio"
    : pathname.startsWith("/guides")
      ? "guides"
      : view === "favorites"
        ? "saved"
        : "home";

  const items = [
    { id: "home", label: "Home", href: "/", icon: Home },
    { id: "guides", label: "Papers", href: "/guides", icon: BookOpen },
    { id: "studio", label: "Studio", href: "/calc/pad-footing", icon: Calculator },
  ] as const;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-vc-border bg-vc-surface/95 px-2 py-1.5 backdrop-blur-md md:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              className={`relative flex flex-col items-center gap-0.5 rounded-2xl px-3.5 py-1.5 text-[11px] font-medium transition-colors ${
                isActive ? "font-semibold text-vc-cyan" : "text-vc-muted hover:text-vc-text"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="bottom-active-nav"
                  transition={snappySpring}
                  className="absolute inset-0 z-0 rounded-2xl bg-vc-mint"
                />
              )}
              <Icon className="relative z-10 h-4 w-4" />
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}

        <motion.button
          type="button"
          onClick={openPalette}
          whileTap={{ scale: 0.94 }}
          transition={snappySpring}
          className="flex flex-col items-center gap-0.5 rounded-2xl px-3.5 py-1.5 text-[11px] font-medium text-vc-muted transition-colors hover:text-vc-text"
        >
          <Search className="h-4 w-4" />
          <span>Search</span>
        </motion.button>

        <Link
          href="/?view=favorites"
          className={`relative flex flex-col items-center gap-0.5 rounded-2xl px-3.5 py-1.5 text-[11px] font-medium transition-colors ${
            activeTab === "saved" ? "font-semibold text-vc-cyan" : "text-vc-muted hover:text-vc-text"
          }`}
        >
          {activeTab === "saved" && (
            <motion.span
              layoutId="bottom-active-nav"
              transition={snappySpring}
              className="absolute inset-0 z-0 rounded-2xl bg-vc-mint"
            />
          )}
          <Bookmark className="relative z-10 h-4 w-4" />
          <span className="relative z-10">Saved</span>
        </Link>
      </div>
    </nav>
  );
}

export function BottomNav() {
  return (
    <Suspense fallback={null}>
      <BottomNavInner />
    </Suspense>
  );
}
