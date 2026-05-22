import type { Delta } from "../delta";
import { formatRelative } from "../delta";
import type { Verdict } from "../types";

interface Props {
  delta: Delta | null;
}

const ARROW = { up: "↑", same: "=", down: "↓" } as const;
const ARROW_COLOR = {
  up: "var(--green)",
  same: "var(--gray-500)",
  down: "var(--red)",
} as const;

function verdictEmoji(v: Verdict): string {
  return v === "GREEN" ? "🟢" : v === "AMBER" ? "🟡" : "🔴";
}

function diffLabel(n: number): string {
  if (n === 0) return "= 0";
  return n > 0 ? `+${n}` : `${n}`;
}

export function DeltaBanner({ delta }: Props) {
  if (!delta) return null;

  const tone: keyof typeof ARROW = delta.verdict_change;
  const color = ARROW_COLOR[tone];

  return (
    <div
      className="riskmap-summary"
      style={{
        borderLeftColor: color,
        marginBottom: 0,
        borderRadius: 0,
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap",
      }}
    >
      <span
        style={{
          fontSize: 18,
          fontWeight: 700,
          color,
          minWidth: 18,
          textAlign: "center",
        }}
        aria-label={`verdict ${tone}`}
      >
        {ARROW[tone]}
      </span>
      <div style={{ fontSize: 12.5 }}>
        <strong>Re-soumission</strong> · {formatRelative(delta.age_minutes)} ·{" "}
        <span style={{ color: "var(--gray-700)" }}>
          structurelle {diffLabel(delta.layer1_diff)}
          {delta.layer2_diff !== null && (
            <> · qualitatif {diffLabel(delta.layer2_diff)}</>
          )}
          {" · "}
          {verdictEmoji(delta.prev.verdict)} → {verdictEmoji(delta.curr.verdict)}
        </span>
      </div>
    </div>
  );
}
