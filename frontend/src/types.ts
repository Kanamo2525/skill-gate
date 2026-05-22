export type UseCaseId = "A" | "B" | "C";

export type GateStatus = "pass" | "fail";

export type Verdict = "GREEN" | "AMBER" | "RED";

export interface StructuralGateResult {
  id: "S1" | "S2" | "S3" | "S4" | "S5";
  label: string;
  status: GateStatus;
  reason: string;
  fix?: string;
}

export interface Layer1Result {
  gates: StructuralGateResult[];
  passed: number;
  failed: number;
  parsed_front_matter: Record<string, unknown> | null;
  body_text: string;
}

export interface UseCaseMeta {
  id: UseCaseId;
  label: string;
  short_desc: string;
  scenario_summary: string;
  expected_output: string[];
  forbidden: string[];
}

export interface QualitativeScore {
  score: number;
  justification: string;
  fix: string;
}

export interface Layer2Result {
  q1: QualitativeScore;
  q2: QualitativeScore;
  q3: QualitativeScore;
  qualitative_total: number;
  blocking: boolean;
}

export interface SubmissionResponse {
  submission_id: string;
  usecase_id: UseCaseId;
  group_name: string | null;
  ts: string;
  layer1: {
    gates: StructuralGateResult[];
    passed: number;
    failed: number;
  };
  layer2: Layer2Result | null;
  layer2_error: string | null;
  verdict: Verdict;
  verdict_label: string;
}

export interface SessionInfo {
  session_id: string;
  label: string | null;
  created_at: string;
}
