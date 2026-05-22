import { useState } from "react";

type UseCaseId = "A" | "B" | "C";

const USE_CASES: { id: UseCaseId; label: string; sub: string }[] = [
  { id: "A", label: "Cadreur de spec", sub: "verbatim → user stories" },
  { id: "B", label: "Triage & revue de risque", sub: "alerte → matrice" },
  { id: "C", label: "Analyste e-commerce", sub: "KPI → actions" },
];

export default function App() {
  const [usecase, setUsecase] = useState<UseCaseId>("B");

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-brand">
          <img src="/cmacgm-logo.png" alt="CMA CGM" className="brand-logo" />
          <div className="brand-text">
            <h1>The Gate</h1>
            <div className="subtitle">
              Quality Gates for Agent Skills · CMA CGM · DSI Shipping
            </div>
          </div>
        </div>
        <nav className="release-picker">
          {USE_CASES.map((uc) => (
            <button
              key={uc.id}
              className={`release-tab ${usecase === uc.id ? "active" : ""}`}
              onClick={() => setUsecase(uc.id)}
            >
              <span className="tab-app">Cas {uc.id} · {uc.label}</span>
              <span className="tab-version">{uc.sub}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="main">
        <div className="column">
          <div className="release-header">
            <div className="label">SOUMISSION</div>
            <h2>
              SKILL.md <span className="version">Cas {usecase}</span>
            </h2>
            <div className="scope">
              Collez votre fichier SKILL.md ici ou téléversez un .md.
            </div>
            <div className="target">
              Couche 1 (structurelle) en &lt; 1 s · Couche 2 (juge LLM) en &lt; 90 s
            </div>
          </div>
          <div className="placeholder">
            <p><strong>SkillEditor</strong> à implémenter (étape 2).</p>
          </div>
        </div>

        <div className="column">
          <div className="agent-panel">
            <div className="agent-header">
              <div>
                <h3>Scorecard</h3>
                <div className="agent-subtitle">
                  Verdict en 3 couleurs — gommettes du programme
                </div>
              </div>
            </div>
            <div className="agent-body idle">
              Aucune soumission. Charge un SKILL.md pour passer la Gate.
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
