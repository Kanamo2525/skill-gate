import type { UseCaseMeta } from "../types";

interface Props {
  usecase: UseCaseMeta | null;
}

export function UseCaseBriefing({ usecase }: Props) {
  if (!usecase) return null;

  return (
    <div className="release-header">
      <div className="label">CAS {usecase.id} · {usecase.label.toUpperCase()}</div>
      <h2>
        Scénario injecté <span className="version">golden set</span>
      </h2>
      <div className="scope">{usecase.scenario_summary}</div>

      <div style={{ marginTop: 12 }}>
        <div className="zone-label">SORTIE ATTENDUE</div>
        <ul style={{ margin: "6px 0 0 0", paddingLeft: 18, fontSize: 12.5, color: "var(--gray-700)" }}>
          {usecase.expected_output.map((item, i) => (
            <li key={i} style={{ marginBottom: 3 }}>{item}</li>
          ))}
        </ul>
      </div>

      {usecase.forbidden.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <div className="zone-label" style={{ color: "var(--red)" }}>
            INTERDITS
          </div>
          <ul style={{ margin: "6px 0 0 0", paddingLeft: 18, fontSize: 12.5, color: "var(--red)" }}>
            {usecase.forbidden.map((item, i) => (
              <li key={i} style={{ marginBottom: 3 }}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
