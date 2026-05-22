import type { Layer1Result } from "../types";

interface Props {
  result: Layer1Result | null;
}

export function GateStructuralPanel({ result }: Props) {
  if (!result) {
    return (
      <div className="agent-panel">
        <div className="agent-header">
          <div>
            <h3>Couche 1 — Gates structurelles</h3>
            <div className="agent-subtitle">
              Parsing déterministe · 5 critères · &lt; 1 s
            </div>
          </div>
        </div>
        <div className="agent-body idle">
          Aucune soumission. Charge ou colle un SKILL.md, puis « Passer la Gate ».
        </div>
      </div>
    );
  }

  const allPass = result.failed === 0;
  const oneFail = result.failed === 1;
  const verdict: { tone: "green" | "amber" | "red"; label: string; sub: string } = allPass
    ? { tone: "green", label: "Structure conforme", sub: "Les 5 gates passent" }
    : oneFail
      ? { tone: "amber", label: "À retravailler", sub: "1 gate échoue" }
      : { tone: "red", label: "Pas encore", sub: `${result.failed} gates échouent` };

  return (
    <div className="agent-panel">
      <div className="agent-header">
        <div>
          <h3>Couche 1 — Gates structurelles</h3>
          <div className="agent-subtitle">
            Parsing déterministe · {result.passed}/5 passées
          </div>
        </div>
      </div>

      <div className="score-strip">
        <div>
          <div className="score-label">Score structurel</div>
          <div className="score-big">
            {result.passed}
            <span className="unit"> / 5</span>
          </div>
        </div>
        <div
          className={`verdict-badge ${
            verdict.tone === "green"
              ? "GO"
              : verdict.tone === "amber"
                ? "GO_WITH_CONDITIONS"
                : "NO_GO"
          }`}
        >
          {verdict.label}
        </div>
      </div>

      <div className="agent-body">
        <div className="risk-zones" style={{ padding: "14px 18px" }}>
          {result.gates.map((g) => (
            <div
              key={g.id}
              className={`signal-card ${g.status === "pass" ? "green" : "red"}`}
            >
              <div className="header">
                <span className="category">{g.id} · {g.label}</span>
                <span
                  className={`status-badge ${g.status === "pass" ? "green" : "red"}`}
                >
                  {g.status === "pass" ? "PASS" : "FAIL"}
                </span>
              </div>
              <div className="metric" style={{ fontWeight: 500, marginTop: 8 }}>
                {g.reason}
              </div>
              {g.fix && g.status === "fail" && (
                <div
                  className="zone-section mitigation"
                  style={{ marginTop: 10 }}
                >
                  <div className="zone-label">Piste de correction</div>
                  <p>{g.fix}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
