import { useEffect, useState } from "react";

import { fetchSessionDetail, type SessionDetail } from "../api";
import type { SubmissionResponse, Verdict } from "../types";

interface Props {
  sessionId: string;
}

const POLL_MS = 3000;

function verdictDot(v: Verdict): string {
  return v === "GREEN" ? "🟢" : v === "AMBER" ? "🟡" : "🔴";
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return iso;
  }
}

function SubmissionRow({ s }: { s: SubmissionResponse }) {
  const blocked = s.layer2?.blocking ?? false;
  return (
    <tr
      style={{
        borderTop: "1px solid var(--gray-200)",
        background: blocked ? "var(--red-bg)" : undefined,
      }}
    >
      <td style={{ padding: "10px 12px", fontSize: 18, textAlign: "center" }}>
        {verdictDot(s.verdict)}
      </td>
      <td style={{ padding: "10px 12px", fontWeight: 600 }}>
        {s.group_name ?? <span style={{ color: "var(--gray-500)" }}>—</span>}
      </td>
      <td style={{ padding: "10px 12px", color: "var(--gray-500)" }}>
        Cas {s.usecase_id}
      </td>
      <td style={{ padding: "10px 12px", color: "var(--gray-500)" }}>
        {formatTime(s.ts)}
      </td>
      <td style={{ padding: "10px 12px", textAlign: "center" }}>
        <span
          className={`status-badge ${
            s.layer1.failed === 0 ? "green" : s.layer1.failed === 1 ? "amber" : "red"
          }`}
        >
          {s.layer1.passed}/5
        </span>
      </td>
      <td style={{ padding: "10px 12px", textAlign: "center" }}>
        {s.layer2 ? (
          <span
            className={`status-badge ${
              s.layer2.qualitative_total >= 6
                ? "green"
                : s.layer2.qualitative_total >= 4
                  ? "amber"
                  : "red"
            }`}
          >
            {s.layer2.qualitative_total}/9
          </span>
        ) : (
          <span style={{ color: "var(--gray-500)", fontSize: 11 }}>—</span>
        )}
      </td>
      <td
        style={{
          padding: "10px 12px",
          fontSize: 12,
          color: "var(--gray-700)",
          maxWidth: 360,
        }}
      >
        {s.verdict_label}
      </td>
    </tr>
  );
}

export function FacilitatorView({ sessionId }: Props) {
  const [detail, setDetail] = useState<SessionDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastTick, setLastTick] = useState<Date | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: number | null = null;

    const poll = async () => {
      try {
        const d = await fetchSessionDetail(sessionId);
        if (!cancelled) {
          setDetail(d);
          setError(null);
          setLastTick(new Date());
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : String(e));
        }
      } finally {
        if (!cancelled) timer = window.setTimeout(poll, POLL_MS);
      }
    };
    poll();
    return () => {
      cancelled = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [sessionId]);

  const subs = detail?.submissions ?? [];
  const grouped: Record<string, SubmissionResponse> = {};
  // Keep latest submission per group for the "live state" row
  for (const s of subs) {
    const key = s.group_name ?? `anon-${s.submission_id}`;
    const prev = grouped[key];
    if (!prev || new Date(s.ts) > new Date(prev.ts)) grouped[key] = s;
  }
  const latestPerGroup = Object.values(grouped).sort((a, b) =>
    a.ts < b.ts ? 1 : -1,
  );

  const counts = subs.reduce(
    (acc, s) => {
      acc[s.verdict] = (acc[s.verdict] ?? 0) + 1;
      return acc;
    },
    {} as Record<Verdict, number>,
  );

  const shareUrl = `${window.location.origin}/?session=${sessionId}`;

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-brand">
          <img src="/cmacgm-logo.png" alt="CMA CGM" className="brand-logo" />
          <div className="brand-text">
            <h1>The Gate · Vue facilitateur</h1>
            <div className="subtitle">
              Session {sessionId} · {subs.length} soumission{subs.length > 1 ? "s" : ""}{" "}
              {lastTick && (
                <span style={{ color: "var(--gray-400)" }}>
                  · maj {formatTime(lastTick.toISOString())}
                </span>
              )}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            className="btn secondary-dark"
            onClick={() => {
              navigator.clipboard?.writeText(shareUrl);
            }}
            title={shareUrl}
          >
            Copier URL groupe
          </button>
          <a
            className="btn primary"
            href="/"
            style={{ textDecoration: "none", display: "inline-block" }}
          >
            ← Quitter
          </a>
        </div>
      </header>

      <main style={{ padding: "20px 24px", overflow: "auto", flex: 1 }}>
        <div
          className="release-header"
          style={{ marginBottom: 16, borderLeftColor: "var(--cma-navy)" }}
        >
          <div className="label">URL À PARTAGER AUX SOUS-GROUPES</div>
          <div
            style={{
              fontFamily:
                "'SF Mono', Menlo, Monaco, Consolas, monospace",
              fontSize: 13,
              marginTop: 8,
              padding: "8px 12px",
              background: "var(--gray-100)",
              borderRadius: 6,
              wordBreak: "break-all",
            }}
          >
            {shareUrl}
          </div>
          <div className="target" style={{ marginTop: 8 }}>
            Chaque sous-groupe ouvre cette URL · saisit son nom de groupe ·
            ses soumissions remontent ici en temps réel (polling 3 s).
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 12,
            marginBottom: 16,
          }}
        >
          {(["GREEN", "AMBER", "RED"] as Verdict[]).map((v) => (
            <div
              key={v}
              className={`signal-card ${v === "GREEN" ? "green" : v === "AMBER" ? "amber" : "red"}`}
              style={{ textAlign: "center" }}
            >
              <div className="value" style={{ fontSize: 28 }}>
                {verdictDot(v)} {counts[v] ?? 0}
              </div>
              <div className="source">
                {v === "GREEN"
                  ? "Fonctionnelles"
                  : v === "AMBER"
                    ? "À retravailler"
                    : "Pas encore"}
              </div>
            </div>
          ))}
        </div>

        {error && <div className="error-banner">{error}</div>}

        {latestPerGroup.length === 0 && !error && (
          <div className="placeholder">
            <div className="spinner" />
            <p>
              <strong>En attente des soumissions…</strong>
            </p>
            <p style={{ fontSize: 12 }}>
              Partage l'URL ci-dessus aux sous-groupes pour démarrer.
            </p>
          </div>
        )}

        {latestPerGroup.length > 0 && (
          <>
            <h3
              style={{
                margin: "8px 0 8px 0",
                fontSize: 13,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "var(--gray-500)",
              }}
            >
              Dernière soumission par groupe ({latestPerGroup.length})
            </h3>
            <div
              style={{
                background: "white",
                borderRadius: 8,
                boxShadow: "var(--shadow-sm)",
                overflow: "hidden",
              }}
            >
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "var(--cma-blue-50)" }}>
                    <th style={{ padding: "10px 12px", textAlign: "center", width: 50 }}></th>
                    <th style={{ padding: "10px 12px", textAlign: "left" }}>Groupe</th>
                    <th style={{ padding: "10px 12px", textAlign: "left" }}>Cas</th>
                    <th style={{ padding: "10px 12px", textAlign: "left" }}>Heure</th>
                    <th style={{ padding: "10px 12px", textAlign: "center" }}>L1</th>
                    <th style={{ padding: "10px 12px", textAlign: "center" }}>L2</th>
                    <th style={{ padding: "10px 12px", textAlign: "left" }}>Verdict</th>
                  </tr>
                </thead>
                <tbody>
                  {latestPerGroup.map((s) => (
                    <SubmissionRow key={s.submission_id} s={s} />
                  ))}
                </tbody>
              </table>
            </div>

            {subs.length > latestPerGroup.length && (
              <>
                <h3
                  style={{
                    margin: "24px 0 8px 0",
                    fontSize: 13,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--gray-500)",
                  }}
                >
                  Historique complet ({subs.length} soumissions)
                </h3>
                <div
                  style={{
                    background: "white",
                    borderRadius: 8,
                    boxShadow: "var(--shadow-sm)",
                    overflow: "hidden",
                  }}
                >
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <tbody>
                      {[...subs]
                        .sort((a, b) => (a.ts < b.ts ? 1 : -1))
                        .map((s) => (
                          <SubmissionRow key={s.submission_id} s={s} />
                        ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
