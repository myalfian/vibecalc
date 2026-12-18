import crypto from "crypto";
import type { CalculationSnapshot } from "@/calculators/types";

const MAX_SNAPSHOTS = 500;
const snapshotMap = new Map<string, CalculationSnapshot>();

export function generateSnapshotId(): string {
  return crypto.randomBytes(5).toString("hex");
}

export function saveSnapshot(snapshot: CalculationSnapshot): CalculationSnapshot {
  if (snapshotMap.size >= MAX_SNAPSHOTS) {
    const oldestKey = snapshotMap.keys().next().value;
    if (oldestKey !== undefined) {
      snapshotMap.delete(oldestKey);
    }
  }
  snapshotMap.set(snapshot.id, snapshot);
  return snapshot;
}

export function getSnapshot(id: string): CalculationSnapshot | undefined {
  return snapshotMap.get(id);
}

export function listSnapshots(options?: {
  slug?: string;
  limit?: number;
}): CalculationSnapshot[] {
  const limit = Math.min(Math.max(options?.limit ?? 20, 1), 100);
  const all = Array.from(snapshotMap.values()).reverse();
  const filtered = options?.slug
    ? all.filter((item) => item.slug === options.slug)
    : all;
  return filtered.slice(0, limit);
}

export function clearSnapshots(): void {
  snapshotMap.clear();
}
