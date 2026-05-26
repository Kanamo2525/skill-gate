import { useEffect, useState } from "react";

import { createSession, fetchUseCases, submitSkill } from "./api";
import { DemoBanner, DemoToggle } from "./components/DemoToggle";
import { Scorecard } from "./components/Scorecard";
import { SkillEditor } from "./components/SkillEditor";
import { UseCaseBriefing } from "./components/UseCaseBriefing";
import type { Delta } from "./delta";
import { computeDelta } from "./delta";
import { buildDemoSubmission } from "./demo";
import type { HistoryEntry } from "./history";
import { clearHistory, listHistory, saveSubmission } from "./history";
import { runLayer1 } from "./layer1/runLayer1";
import type {
  Layer1Result,
  SubmissionResponse,
  UseCaseId,
  UseCaseMeta,
} from "./types";
import { FacilitatorView } from "./views/FacilitatorView";
import { SkeletonsView } from "./views/SkeletonsView";

function getQueryParam(name: string): string | null {
  return new URLSearchParams(window.location.search).get(name);
}

export default function App() {
  const facilitatorSession = getQueryParam("facilitator");
  if (facilitatorSession) {
    return <FacilitatorView sessionId={facilitatorSession} />;
  }
  const skeletons = getQueryParam("skeletons");
  if (skeletons !== null) {
    return <SkeletonsView />;
  }
  return <GroupApp />;
}

function GroupApp() {
  const [sessionId, setSessionId] = useState<string | null>(
    getQueryParam("session"),
  );
  const [groupName, setGroupName] = useState<string>(
    () => localStorage.getItem("thegate.group_name") ?? "",
  );

  const [usecases, setUsecases] = useState<UseCaseMeta[]>([]);
  const [usecaseId, setUsecaseId] = useState<UseCaseId>("B");
  const [skillMd, setSkillMd] = useState<string>("");

  const [layer1, setLayer1] = useState<Layer1Result | null>(null);
  const [submission, setSubmission] = useState<SubmissionResponse | null>(null);
  const [delta, setDelta] = useState<Delta | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isJudging, setIsJudging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [demoMode, setDemoMode] = useState<boolean>(false);
  const [creatingSession, setCreatingSession] = useState(false);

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

  useEffect(() => {
    if (groupName) localStorage.setItem("thegate.group_name", groupName);
  }, [groupName]);

  const currentUseCase = usecases.find((u) => u.id === usecaseId) ?? null;

  const handleRun = async () => {
    setError(null);
    setSubmission(null);
    setDelta(null);
    setIsJudging(false);

    const l1 = runLayer1(skillMd);
    setLayer1(l1);

    if (demoMode) {
      // Bypass network, return pre-scored cas B
      setIsJudging(true);
      await new Promise((r) => setTimeout(r, 600));
      const res = buildDemoSubmission();
      const { current, previous } = saveSubmission(res);
      setSubmission(res);
      setDelta(computeDelta(current, previous));
      setHistory(listHistory(res.usecase_id));
      setIsJudging(false);
      return;
    }

    setIsJudging(true);
    try {
      const res = await submitSkill({
        usecase_id: usecaseId,
        markdown: skillMd,
        group_name: groupName || undefined,
        session_id: sessionId || undefined,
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

  const handleCreateFacilitatorSession = async () => {
    setCreatingSession(true);
    try {
      const info = await createSession();
      window.location.href = `/?facilitator=${info.session_id}`;
    } catch (e) {
      setError(
        `Impossible de créer la session : ${e instanceof Error ? e.message : String(e)}`,
      );
      setCreatingSession(false);
    }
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

      {demoMode && <DemoBanner />}

      <div
        style={{
          padding: "10px 24px",
          background: "var(--gray-50)",
          borderBottom: "1px solid var(--gray-200)",
          display: "flex",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
          fontSize: 12.5,
        }}
      >
        {sessionId ? (
          <>
            <span style={{ color: "var(--gray-500)" }}>
              Session :{" "}
              <strong style={{ color: "var(--cma-navy)" }}>{sessionId}</strong>
            </span>
            <span style={{ color: "var(--gray-300)" }}>·</span>
            <label style={{ color: "var(--gray-500)" }}>Groupe :</label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="ex. equipe-bleue"
              style={{
                padding: "5px 8px",
                border: "1px solid var(--gray-300)",
                borderRadius: 4,
                fontSize: 12.5,
                minWidth: 160,
              }}
            />
          </>
        ) : (
          <>
            <span style={{ color: "var(--gray-500)" }}>
              Mode local · aucune session active
            </span>
            <button
              onClick={handleCreateFacilitatorSession}
              disabled={creatingSession}
              className="btn secondary-dark"
              style={{ fontSize: 11.5 }}
            >
              {creatingSession ? "Création…" : "Mode facilitateur (créer session)"}
            </button>
          </>
        )}
        <div style={{ marginLeft: "auto" }}>
          <DemoToggle active={demoMode} onToggle={() => setDemoMode(!demoMode)} />
        </div>
      </div>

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
