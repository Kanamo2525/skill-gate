import { useEffect, useState } from "react";

import { fetchUseCases, submitSkill } from "./api";
import { Scorecard } from "./components/Scorecard";
import { SkillEditor } from "./components/SkillEditor";
import { UseCaseBriefing } from "./components/UseCaseBriefing";
import type { Delta } from "./delta";
import { computeDelta } from "./delta";
import type { HistoryEntry } from "./history";
import { clearHistory, listHistory, saveSubmission } from "./history";
import { runLayer1 } from "./layer1/runLayer1";
import type {
  Layer1Result,
  SubmissionResponse,
  UseCaseId,
  UseCaseMeta,
} from "./types";

export default function App() {
  const [usecases, setUsecases] = useState<UseCaseMeta[]>([]);
  const [usecaseId, setUsecaseId] = useState<UseCaseId>("B");
  const [skillMd, setSkillMd] = useState<string>("");

  const [layer1, setLayer1] = useState<Layer1Result | null>(null);
  const [submission, setSubmission] = useState<SubmissionResponse | null>(null);
  const [delta, setDelta] = useState<Delta | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isJudging, setIsJudging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchUseCases()
      .then(setUsecases)
      .catch((e) =>
        setError(`Impossible de charger les cas d'usage : ${e.message}`),
      );
  }, []);

  useEffect(() => {
    setHistory(listHistory(usecaseId));
    setLayer1(null);
    setSubmission(null);
    setDelta(null);
    setError(null);
  }, [usecaseId]);

  const currentUseCase = usecases.find((u) => u.id === usecaseId) ?? null;

  const handleRun = async () => {
    setError(null);
    setSubmission(null);
    setDelta(null);
    setIsJudging(false);

    const l1 = runLayer1(skillMd);
    setLayer1(l1);

    setIsJudging(true);
    try {
      const res = await submitSkill({
        usecase_id: usecaseId,
        markdown: skillMd,
        layer1: l1,
      });
      const { current, previous } = saveSubmission(res);
      setSubmission(res);
      setDelta(computeDelta(current, previous));
      setHistory(listHistory(usecaseId));
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(`Échec du juge : ${msg}`);
    } finally {
      setIsJudging(false);
    }
  };

  const handleClearHistory = () => {
    clearHistory(usecaseId);
    setHistory([]);
    setDelta(null);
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
          {usecases.map((uc) => (
            <button
              key={uc.id}
              className={`release-tab ${usecaseId === uc.id ? "active" : ""}`}
              onClick={() => setUsecaseId(uc.id)}
            >
              <span className="tab-app">Cas {uc.id} · {uc.label}</span>
              <span className="tab-version">{uc.short_desc}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="main">
        <div className="column">
          <UseCaseBriefing usecase={currentUseCase} />
          <SkillEditor
            value={skillMd}
            onChange={setSkillMd}
            onRun={handleRun}
            isRunning={isJudging}
          />
        </div>
        <div className="column">
          <Scorecard
            layer1={layer1}
            submission={submission}
            isJudging={isJudging}
            error={error}
            delta={delta}
            history={history}
            onClearHistory={handleClearHistory}
          />
        </div>
      </main>
    </div>
  );
}
