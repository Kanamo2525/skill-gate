import type { Delta } from "../delta";
import type { HistoryEntry } from "../history";
import type { Layer1Result, Layer2Result, SubmissionResponse, Verdict } from "../types";
import { DeltaBanner } from "./DeltaBanner";
import { HistoryStrip } from "./HistoryStrip";

interface Props {
  layer1: Layer1Result | null;
  submission: SubmissionResponse | null;
  isJudging: boolean;
  error: string | null;
  delta: Delta | null;
  history: HistoryEntry[];
  onClearHistory: () => void;
}

function verdictClass(v: Verdict | null): string {
  switch (v) {
    case "GREEN":
      return "GO";
    case "AMBER":
      return "GO_WITH_CONDITIONS";
    case "RED":
      return "NO_GO";
    default:
      return "GO_WITH_CONDITIONS";
  }
}

function verdictEmoji(v: Verdict | null): string {
  return v === "GREEN" ? "🟢" : v === "AMBER" ? "🟡" : v === "RED" ? "🔴" : "⚪";
}

function Q({ id, label, q }: { id: string; label: string; q: { score: number; justification: string; fix: string } }) {
  const tone = q.score >= 2 ? "green" : q.score === 1 ? "amber" : "red";
  return (
    <div className={`signal-card ${tone}`}>
      <div className="header">
        <span className="category">{id} · {label}</span>
        <span className={`status-badge ${tone}`}>{q.score} / 3</span>
      </div>
      <div className="metric" style={{ fontWeight: 500, marginTop: 8 }}>
        {q.justification}
      </div>
      {q.fix && (
        <div className="zone-section mitigation" style={{ marginTop: 10 }}>
          <div className="zone-label">Piste de correction</div>
          <p>{q.fix}</p>
        </div>
      )}
    </div>
  );
}

export function Scorecard({
  layer1,
  submission,
  isJudging,
  error,
  delta,
  history,
  onClearHistory,
}: Props) {
  if (!layer1 && !submission && history.length === 0) {
    return (
      <div className="agent-panel">
        <div className="agent-header">
          <div>
            <h3>Scorecard</h3>
            <div className="agent-subtitle">Verdict en 3 couleurs — gommettes du programme</div>
          </div>
        </div>
        <div className="agent-body idle">
          Aucune soumission. Charge ou colle un SKILL.md, puis « Passer la Gate ».
        </div>
      </div>
    );
  }

  // When no current submission but history exists, show the empty top
  // and let the history strip carry the context.
  if (!layer1 && !submission) {
    return (
      <div className="agent-panel">
        <div className="agent-header">
          <div>
            <h3>Scorecard</h3>
            <div className="agent-subtitle">Aucune soumission active</div>
          </div>
        </div>
        <div className="agent-body idle" style={{ minHeight: 80 }}>
          Charge un nouveau SKILL.md pour une nouvelle évaluation.
        </div>
        <HistoryStrip entries={history} onClear={onClearHistory} />
      </div>
    );
  }

  const l1 = submission?.layer1 ?? layer1!;
  const l2: Layer2Result | null = submission?.layer2 ?? null;
  const verdict: Verdict | null = submission?.verdict ?? null;
  const verdictLabel = submission?.verdict_label ?? (isJudging ? "Évaluation en cours…" : "Verdict structurel partiel");

  return (
    <div className="agent-panel">
      <div className="agent-header">
        <div>
          <h3>Scorecard</h3>
          <div className="agent-subtitle">
            {l1.passed}/5 structurelles{l2 ? ` · ${l2.qualitative_total}/9 qualitatif` : ""}
          </div>
        </div>
      </div>

      <div className="score-strip">
        <div>
          <div className="score-label">Verdict</div>
          <div className="score-big" style={{ fontSize: 32 }}>
            {verdictEmoji(verdict)}
          </div>
        </div>
        <div className={`verdict-badge ${verdictClass(verdict)}`}>
          {verdictLabel}
        </div>
      </div>

      <DeltaBanner delta={delta} />

      {error && <div className="error-banner" style={{ margin: "12px 18px" }}>{error}</div>}

      <div className="agent-body" style={{ padding: 0 }}>
        <div className="risk-zones" style={{ padding: "14px 18px" }}>
          <h4 style={{ margin: "0 0 8px 0", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--gray-500)" }}>
            Couche 1 — Structurelle
          </h4>
          {l1.gates.map((g) => (
            <div key={g.id} className={`signal-card ${g.status === "pass" ? "green" : "red"}`}>
              <div className="header">
                <span className="category">{g.id} · {g.label}</span>
                <span className={`status-badge ${g.status === "pass" ? "green" : "red"}`}>
                  {g.status === "pass" ? "PASS" : "FAIL"}
                </span>
              </div>
              <div className="metric" style={{ fontWeight: 500, marginTop: 8 }}>{g.reason}</div>
              {g.fix && g.status === "fail" && (
                <div className="zone-section mitigation" style={{ marginTop: 10 }}>
                  <div className="zone-label">Piste de correction</div>
                  <p>{g.fix}</p>
                </div>
              )}
            </div>
          ))}

          <h4 style={{ margin: "18px 0 8px 0", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--gray-500)" }}>
            Couche 2 — Qualitative (juge Mistral)
          </h4>

          {isJudging && !l2 && (
            <div className="placeholder">
              <div className="spinner" />
              <p><strong>Le juge évalue Q1 · Q2 · Q3…</strong></p>
              <p style={{ fontSize: 11.5, marginTop: 4 }}>Mistral, JSON strict · 30 à 90 s typiquement.</p>
            </div>
          )}

          {l2 && (
            <>
              <Q id="Q1" label="Déclenchabilité" q={l2.q1} />
              <Q id="Q2" label="Couverture des garde-fous" q={l2.q2} />
              <Q id="Q3" label="Autonomie ≤ gouvernance" q={l2.q3} />
              {l2.blocking && (
                <div className="error-banner" style={{ marginTop: 8 }}>
                  Garde-fou Q3 violé (score 0) — verdict forcé à 🔴, quel que soit le reste.
                </div>
              )}
            </>
          )}

          {submission?.layer2_error && !l2 && (
            <div className="error-banner">
              Score qualitatif indisponible — {submission.layer2_error}
            </div>
          )}
        </div>
      </div>

      <HistoryStrip entries={history} onClear={onClearHistory} />
    </div>
  );
}
