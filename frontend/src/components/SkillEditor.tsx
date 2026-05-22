import { useRef, useState } from "react";

interface Props {
  value: string;
  onChange: (v: string) => void;
  onRun: () => void;
  isRunning: boolean;
}

const EXAMPLES = [
  { id: "piege", label: "Exemple piégé (cas B)", file: "/examples/skill-triage-piege.md" },
  { id: "propre", label: "Exemple correct (cas B)", file: "/examples/skill-triage-propre.md" },
];

export function SkillEditor({ value, onChange, onRun, isRunning }: Props) {
  const [status, setStatus] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    const text = await file.text();
    onChange(text);
    setStatus(`Chargé : ${file.name} (${file.size} octets)`);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const loadExample = async (path: string, label: string) => {
    setStatus(`Chargement : ${label}…`);
    try {
      const res = await fetch(path);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      onChange(text);
      setStatus(`Chargé : ${label}`);
    } catch (err) {
      setStatus(`Échec chargement : ${err instanceof Error ? err.message : "erreur"}`);
    }
  };

  return (
    <div className="agent-panel">
      <div className="agent-header">
        <div>
          <h3>SKILL.md</h3>
          <div className="agent-subtitle">
            Colle ton fichier, téléverse-le ou charge un exemple
          </div>
        </div>
      </div>

      <div className="agent-action-bar">
        <button
          className="btn primary"
          onClick={onRun}
          disabled={isRunning || value.trim().length === 0}
        >
          {isRunning ? "Analyse…" : "Passer la Gate"}
        </button>
        <button
          className="btn secondary-dark"
          onClick={() => fileRef.current?.click()}
          disabled={isRunning}
        >
          Téléverser .md
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".md,.markdown,text/markdown,text/plain"
          style={{ display: "none" }}
          onChange={handleUpload}
        />
        {EXAMPLES.map((ex) => (
          <button
            key={ex.id}
            className="btn secondary-dark"
            onClick={() => loadExample(ex.file, ex.label)}
            disabled={isRunning}
          >
            {ex.label}
          </button>
        ))}
        {status && <span className="action-hint">{status}</span>}
      </div>

      <div className="agent-body" style={{ padding: 0 }}>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          placeholder={`---\nname: ma-skill\ndescription: >\n  À utiliser quand …\n  Ne PAS utiliser pour …\n…\n---\n\n## Persona & sortie\n…`}
          spellCheck={false}
          style={{
            width: "100%",
            height: "100%",
            minHeight: "400px",
            border: "none",
            outline: "none",
            padding: "16px 18px",
            fontFamily:
              "'SF Mono', Menlo, Monaco, Consolas, 'Courier New', monospace",
            fontSize: "12.5px",
            lineHeight: 1.55,
            resize: "none",
            background: "white",
            color: "var(--gray-900)",
          }}
        />
      </div>
    </div>
  );
}
