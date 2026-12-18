"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Command, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { CATEGORY_META, searchCalculators } from "@/calculators/registry";
import { backdropFade, modalPanel, snappySpring } from "@/lib/motion";

interface CommandPaletteContextValue {
  openPalette: () => void;
  closePalette: () => void;
}

const CommandPaletteContext = createContext<CommandPaletteContextValue>({
  openPalette: () => {},
  closePalette: () => {},
});

export function useCommandPalette() {
  return useContext(CommandPaletteContext);
}

export function CommandPaletteProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const openPalette = useCallback(() => {
    setIsOpen(true);
    setQuery("");
    setActiveIndex(0);
  }, []);

  const closePalette = useCallback(() => {
    setIsOpen(false);
  }, []);

  const results = useMemo(() => searchCalculators(query), [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => {
          const next = !prev;
          if (next) {
            setQuery("");
            setActiveIndex(0);
          }
          return next;
        });
      } else if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  const navigateTo = useCallback(
    (slug: string) => {
      setIsOpen(false);
      router.push(`/calc/${slug}`);
    },
    [router]
  );

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        results.length > 0 ? (prev + 1) % results.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      navigateTo(results[activeIndex].slug);
    }
  };

  return (
    <CommandPaletteContext.Provider value={{ openPalette, closePalette }}>
      {children}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="palette-backdrop"
            variants={backdropFade}
            initial="initial"
            animate="animate"
            exit="exit"
            className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-20 backdrop-blur-sm"
            onClick={closePalette}
            role="dialog"
            aria-modal="true"
            aria-label="Search engineering calculators"
          >
            <motion.div
              key="palette-panel"
              variants={modalPanel}
              initial="initial"
              animate="animate"
              exit="exit"
              className="w-full max-w-2xl overflow-hidden rounded-2xl border border-vc-border bg-vc-surface shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 border-b border-vc-border px-4 py-3">
                <Search className="h-4 w-4 text-vc-cyan" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Search formulas, standards (NEC, ASME, Eurocode), or units..."
                  className="w-full bg-transparent text-sm text-vc-text placeholder-vc-muted outline-none"
                />
                <motion.button
                  type="button"
                  onClick={closePalette}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  transition={snappySpring}
                  className="rounded-lg p-1 text-vc-muted hover:bg-vc-border hover:text-vc-text"
                  aria-label="Close search"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>

              <div className="max-h-96 overflow-y-auto p-2">
                {results.length === 0 ? (
                  <div className="py-10 text-center text-sm text-vc-muted">
                    No calculators match &ldquo;{query}&rdquo;.
                  </div>
                ) : (
                  <ul className="space-y-1">
                    {results.map((calc, idx) => {
                      const meta = CATEGORY_META[calc.category];
                      const isSelected = idx === activeIndex;
                      return (
                        <li key={calc.slug} className="relative">
                          <button
                            type="button"
                            onClick={() => navigateTo(calc.slug)}
                            onMouseEnter={() => setActiveIndex(idx)}
                            className={`relative flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors duration-150 ${
                              isSelected
                                ? "text-vc-text"
                                : "text-vc-muted hover:text-vc-text"
                            }`}
                          >
                            {isSelected && (
                              <motion.span
                                layoutId="palette-active-row"
                                transition={snappySpring}
                                className="absolute inset-0 z-0 rounded-xl bg-vc-mint/70 ring-1 ring-vc-cyan/30"
                              />
                            )}
                            <div className="relative z-10 min-w-0 pr-3">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-vc-text">
                                  {calc.title}
                                </span>
                                <span
                                  className={`rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${meta.accentClass}`}
                                >
                                  {meta.label}
                                </span>
                              </div>
                              <p className="mt-0.5 truncate font-mono text-xs text-vc-muted">
                                {calc.formulaDisplay}
                              </p>
                            </div>
                            <ArrowRight className="relative z-10 h-4 w-4 shrink-0 text-vc-cyan" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-vc-border bg-vc-bg/60 px-4 py-2 text-[11px] text-vc-muted">
                <div className="flex items-center gap-3">
                  <span>↑↓ Navigate</span>
                  <span>↵ Open</span>
                  <span>Esc Close</span>
                </div>
                <span className="flex items-center gap-1 font-mono">
                  <Command className="h-3 w-3" /> K
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </CommandPaletteContext.Provider>
  );
}
