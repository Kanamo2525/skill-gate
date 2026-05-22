export type UseCaseId = "A" | "B" | "C";

export type GateStatus = "pass" | "fail";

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
