import type { HistoryEntry } from "./history";
import type { Verdict } from "./types";

const VERDICT_RANK: Record<Verdict, number> = { RED: 0, AMBER: 1, GREEN: 2 };

export type VerdictChange = "up" | "same" | "down";

export interface Delta {
  prev: HistoryEntry;
  curr: HistoryEntry;
  layer1_diff: number; // +1 = one more structural gate now passes
  layer2_diff: number | null; // +N qualitative points; null if either side missing
  verdict_change: VerdictChange;
  age_minutes: number;
}

export function computeDelta(
  curr: HistoryEntry,
  prev: HistoryEntry | null,
): Delta | null {
  if (!prev) return null;

  const l1 = curr.layer1_passed - prev.layer1_passed;
  const l2 =
    curr.layer2_total !== null && prev.layer2_total !== null
      ? curr.layer2_total - prev.layer2_total
      : null;

  const rankCurr = VERDICT_RANK[curr.verdict];
  const rankPrev = VERDICT_RANK[prev.verdict];
  const verdict_change: VerdictChange =
    rankCurr > rankPrev ? "up" : rankCurr < rankPrev ? "down" : "same";

  const ms = new Date(curr.ts).getTime() - new Date(prev.ts).getTime();
  const age_minutes = Math.max(0, Math.round(ms / 60000));

  return { prev, curr, layer1_diff: l1, layer2_diff: l2, verdict_change, age_minutes };
}

export function formatRelative(minutes: number): string {
  if (minutes < 1) return "à l'instant";
  if (minutes === 1) return "il y a 1 min";
  if (minutes < 60) return `il y a ${minutes} min`;
  const h = Math.floor(minutes / 60);
  return h === 1 ? "il y a 1 h" : `il y a ${h} h`;
}
