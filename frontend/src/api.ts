import type {
  Layer1Result,
  SubmissionResponse,
  UseCaseMeta,
} from "./types";

const BASE = ""; // same-origin (Vercel rewrites /api/*)

export async function fetchUseCases(): Promise<UseCaseMeta[]> {
  const res = await fetch(`${BASE}/api/usecases`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export interface SubmitPayload {
  usecase_id: "A" | "B" | "C";
  markdown: string;
  group_name?: string;
  layer1: Layer1Result;
}

export async function submitSkill(payload: SubmitPayload): Promise<SubmissionResponse> {
  const layer1ForApi = {
    gates: payload.layer1.gates,
    passed: payload.layer1.passed,
    failed: payload.layer1.failed,
  };
  const res = await fetch(`${BASE}/api/skills/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      usecase_id: payload.usecase_id,
      markdown: payload.markdown,
      group_name: payload.group_name,
      layer1: layer1ForApi,
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}
