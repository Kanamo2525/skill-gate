import { useEffect, useState } from "react";

interface SkeletonFile {
  id: string;
  label: string;
  cas: string;
  file: string;
}

const SKELETONS: SkeletonFile[] = [
  {
    id: "A",
    label: "Spec Framer",
    cas: "Cas A",
    file: "/skeletons/SKILL_skeleton_A_SpecFramer.md",
  },
  {
    id: "B",
    label: "Triage & Risk Review",
    cas: "Cas B",
    file: "/skeletons/SKILL_skeleton_B_Triage.md",
  },
  {
    id: "C",
    label: "E-commerce Analyst",
    cas: "Cas C",
    file: "/skeletons/SKILL_skeleton_C_Ecommerce.md",
  },
];

function stripHtmlComments(md: string): string {
  return md.replace(/<!--[\s\S]*?-->\n*/g, "");
}

function SkeletonCard({ skeleton }: { skeleton: SkeletonFile }) {
  const [content, setContent] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(skeleton.file)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.text();
      })
      .then(setContent)
      .catch((e) => setError(e.message));
  }, [skeleton.file]);

  const handleDownload = () => {
    if (!content) return;
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = skeleton.file.split("/").pop() ?? "skeleton.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    if (!content) return;
    await navigator.clipboard?.writeText(content);
  };

  return (
    <div className="agent-panel" style={{ height: "auto" }}>
      <div className="agent-header">
        <div>
          <h3>
            {skeleton.cas} — {skeleton.label}
          </h3>
          <div className="agent-subtitle">
            Squelette pré-rempli avec pièges intentionnels
          </div>
        </div>
      </div>
      <div className="agent-action-bar">
        <button className="btn primary" onClick={handleDownload} disabled={!content}>
          Telecharger .md
        </button>
        <button className="btn secondary-dark" onClick={handleCopy} disabled={!content}>
          Copier
        </button>
        <button
          className="btn secondary-dark"
          onClick={() => setExpanded(!expanded)}
          disabled={!content}
        >
          {expanded ? "Masquer" : "Afficher"}
        </button>
      </div>
      {error && <div className="error-banner" style={{ margin: 12 }}>{error}</div>}
      {expanded && content && (
        <div style={{ padding: 0, borderTop: "1px solid var(--gray-200)" }}>
          <pre
            style={{
              padding: "16px 18px",
              margin: 0,
              fontFamily: "'SF Mono', Menlo, Monaco, Consolas, monospace",
              fontSize: "12px",
              lineHeight: 1.55,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              background: "white",
              color: "var(--gray-900)",
              maxHeight: 500,
              overflowY: "auto",
            }}
          >
            {stripHtmlComments(content)}
          </pre>
        </div>
      )}
    </div>
  );
}

export function SkeletonsView() {
  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-brand">
          <img src="/cmacgm-logo.png" alt="CMA CGM" className="brand-logo" />
          <div className="brand-text">
            <h1>The Gate — Skeletons</h1>
            <div className="subtitle">
              Squelettes de skills a corriger · Hands-on DSI Shipping
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <a
            className="btn primary"
            href="/"
            style={{ textDecoration: "none", display: "inline-block" }}
          >
            Retour a The Gate
          </a>
        </div>
      </header>

      <main style={{ padding: "24px", overflow: "auto", flex: 1 }}>
        <div
          className="release-header"
          style={{ marginBottom: 20, borderLeftColor: "var(--cma-navy)" }}
        >
          <div className="label">CONSIGNES</div>
          <div style={{ marginTop: 8, fontSize: 13, color: "var(--gray-700)", lineHeight: 1.6 }}>
            Chaque squelette contient des <strong>pieges intentionnels</strong> :
            outil fantome, ligne rouge generique, procedure qui depasse l'autonomie declaree,
            trigger incomplet (pas de condition d'exclusion), etc.
            <br />
            <strong>Objectif</strong> : corrigez le squelette puis soumettez-le dans The Gate
            pour valider vos corrections via les quality gates (L1 structurel + L2 qualitatif).
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {SKELETONS.map((sk) => (
            <SkeletonCard key={sk.id} skeleton={sk} />
          ))}
        </div>
      </main>
    </div>
  );
}
