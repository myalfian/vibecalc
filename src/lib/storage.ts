import type { UnitSystem } from "@/calculators/types";

const PINS_KEY = "vibecalc:pins:v1";
const RECENTS_KEY = "vibecalc:recents:v1";
const UNIT_KEY = "vibecalc:unit:v1";

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function getPinnedSlugs(): string[] {
  return safeReadJson<string[]>(PINS_KEY, ["voltage-drop-1p", "beam-udl", "reynolds-number"]);
}

export function togglePinnedSlug(slug: string): string[] {
  const current = getPinnedSlugs();
  const next = current.includes(slug)
    ? current.filter((s) => s !== slug)
    : [slug, ...current].slice(0, 12);
  safeWriteJson(PINS_KEY, next);
  return next;
}

export function getRecentSlugs(): string[] {
  return safeReadJson<string[]>(RECENTS_KEY, []);
}

export function recordRecentSlug(slug: string): string[] {
  const current = getRecentSlugs().filter((s) => s !== slug);
  const next = [slug, ...current].slice(0, 6);
  safeWriteJson(RECENTS_KEY, next);
  return next;
}

export function getUnitPreference(): UnitSystem {
  if (typeof window === "undefined") return "SI";
  try {
    const val = window.localStorage.getItem(UNIT_KEY);
    return val === "Imperial" ? "Imperial" : "SI";
  } catch {
    return "SI";
  }
}

export function setUnitPreference(unit: UnitSystem): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(UNIT_KEY, unit);
  } catch {
    // Ignore
  }
}
