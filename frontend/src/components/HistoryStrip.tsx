import { useState } from "react";

import type { HistoryEntry } from "../history";
import type { Verdict } from "../types";

interface Props {
  entries: HistoryEntry[];
  onClear: () => void;
}

function verdictDot(v: Verdict): string {
  return v === "GREEN" ? "🟢" : v === "AMBER" ? "🟡" : "🔴";
}

function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return iso;
  }
}

export function HistoryStrip({ entries, onClear }: Props) {
  const [confirming, setConfirming] = useState(false);

  if (entries.length === 0) return null;

  return (
    <div
      style={{
        padding: "12px 18px",
        borderTop: "1px solid var(--gray-200)",
        background: "var(--gray-50)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <div
          style={{
            fontSize: 11,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "var(--gray-500)",
            fontWeight: 700,
          }}
        >
          Historique de ce cas — {entries.length} soumission{entries.length > 1 ? "s" : ""}
        </div>
        {confirming ? (
          <span style={{ fontSize: 11.5 }}>
            Confirmer ?{" "}
            <button
              onClick={() => {
                setConfirming(false);
                onClear();
              }}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--red)",
                fontWeight: 700,
                cursor: "pointer",
                padding: "0 4px",
              }}
            >
              effacer
            </button>{" "}
            ·{" "}
            <button
              onClick={() => setConfirming(false)}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--gray-500)",
                cursor: "pointer",
                padding: "0 4px",
              }}
            >
              annuler
            </button>
          </span>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            style={{
              background: "transparent",
              border: "none",
              color: "var(--gray-500)",
              fontSize: 11.5,
              cursor: "pointer",
              padding: 0,
              textDecoration: "underline",
            }}
          >
            effacer
          </button>
        )}
      </div>

      <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 4 }}>
        {entries.map((e, i) => (
          <li
            key={e.submission_id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 12,
              color: i === 0 ? "var(--gray-900)" : "var(--gray-700)",
              fontWeight: i === 0 ? 600 : 400,
              padding: "3px 0",
            }}
          >
            <span style={{ width: 32, color: "var(--gray-500)" }}>#{entries.length - i}</span>
            <span>{verdictDot(e.verdict)}</span>
            <span style={{ width: 50 }}>{formatTime(e.ts)}</span>
            <span style={{ width: 60 }}>L1 {e.layer1_passed}/5</span>
            <span style={{ width: 60 }}>
              {e.layer2_total !== null ? `L2 ${e.layer2_total}/9` : "L2 —"}
            </span>
            <span style={{ color: "var(--gray-500)", fontSize: 11.5 }}>
              {e.verdict_label}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
