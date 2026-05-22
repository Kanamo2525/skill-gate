import type { SubmissionResponse, UseCaseId, Verdict } from "./types";

const KEY = "thegate.history.v1";
const MAX_ENTRIES_PER_CASE = 20;

export interface HistoryEntry {
  submission_id: string;
  usecase_id: UseCaseId;
  ts: string;
  layer1_passed: number;
  layer1_failed: number;
  layer2_total: number | null;
  q3_blocking: boolean;
  verdict: Verdict;
  verdict_label: string;
}

type Store = Record<UseCaseId, HistoryEntry[]>;

function emptyStore(): Store {
  return { A: [], B: [], C: [] };
}

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<Store>;
    return {
      A: parsed.A ?? [],
      B: parsed.B ?? [],
      C: parsed.C ?? [],
    };
  } catch {
    return emptyStore();
  }
}

function write(store: Store): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* quota or private mode — silent */
  }
}

export function toEntry(s: SubmissionResponse): HistoryEntry {
  return {
    submission_id: s.submission_id,
    usecase_id: s.usecase_id,
    ts: s.ts,
    layer1_passed: s.layer1.passed,
    layer1_failed: s.layer1.failed,
    layer2_total: s.layer2 ? s.layer2.qualitative_total : null,
    q3_blocking: s.layer2 ? s.layer2.blocking : false,
    verdict: s.verdict,
    verdict_label: s.verdict_label,
  };
}

export function saveSubmission(s: SubmissionResponse): {
  current: HistoryEntry;
  previous: HistoryEntry | null;
} {
  const store = read();
  const entry = toEntry(s);
  const arr = store[s.usecase_id];
  const previous = arr.length > 0 ? arr[0] : null;
  const next = [entry, ...arr].slice(0, MAX_ENTRIES_PER_CASE);
  store[s.usecase_id] = next;
  write(store);
  return { current: entry, previous };
}

export function listHistory(usecase: UseCaseId): HistoryEntry[] {
  return read()[usecase] ?? [];
}

export function clearHistory(usecase?: UseCaseId): void {
  if (!usecase) {
    write(emptyStore());
    return;
  }
  const store = read();
  store[usecase] = [];
  write(store);
}
