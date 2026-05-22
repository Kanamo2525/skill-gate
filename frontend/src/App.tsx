import { useState } from "react";

import { GateStructuralPanel } from "./components/GateStructuralPanel";
import { SkillEditor } from "./components/SkillEditor";
import { runLayer1 } from "./layer1/runLayer1";
import type { Layer1Result, UseCaseId } from "./types";

const USE_CASES: { id: UseCaseId; label: string; sub: string }[] = [
  { id: "A", label: "Cadreur de spec", sub: "verbatim → user stories" },
  { id: "B", label: "Triage & revue de risque", sub: "alerte → matrice" },
  { id: "C", label: "Analyste e-commerce", sub: "KPI → actions" },
];

export default function App() {
  const [usecase, setUsecase] = useState<UseCaseId>("B");
  const [skillMd, setSkillMd] = useState<string>("");
  const [result, setResult] = useState<Layer1Result | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const handleRun = () => {
    setIsRunning(true);
    // Layer 1 is synchronous; tiny timeout lets the spinner state render.
    setTimeout(() => {
      const r = runLayer1(skillMd);
      setResult(r);
      setIsRunning(false);
    }, 50);
  };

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
          <SkillEditor
            value={skillMd}
            onChange={setSkillMd}
            onRun={handleRun}
            isRunning={isRunning}
          />
        </div>
        <div className="column">
          <GateStructuralPanel result={result} />
        </div>
      </main>
    </div>
  );
}
