interface Props {
  active: boolean;
  onToggle: () => void;
}

export function DemoToggle({ active, onToggle }: Props) {
  return (
    <button
      onClick={onToggle}
      className="btn secondary"
      style={{
        background: active ? "var(--amber)" : "transparent",
        color: active ? "white" : "var(--cma-navy)",
        border: active ? "none" : "1px solid var(--gray-300)",
        padding: "7px 14px",
        borderRadius: 6,
        fontWeight: 700,
        fontSize: 11.5,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        cursor: "pointer",
      }}
      title={active
        ? "Mode démo actif — toutes les évaluations sont pré-scorées"
        : "Activer le mode démo (utile en cas de réseau coupé)"}
    >
      {active ? "● Mode démo ON" : "Mode démo"}
    </button>
  );
}

export function DemoBanner() {
  return (
    <div
      style={{
        background: "var(--amber-bg)",
        color: "var(--amber)",
        borderBottom: "2px solid var(--amber)",
        padding: "8px 24px",
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: "0.04em",
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}
    >
      <span style={{ fontSize: 14 }}>⚠</span>
      <span>
        <strong>MODE DÉMO actif</strong> · données pré-scorées · aucun appel
        réseau · résultats reproductibles pour briefing facilitateur
      </span>
    </div>
  );
}
