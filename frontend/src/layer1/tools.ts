import type { StructuralGateResult } from "../types";

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Returns true if `tool` appears as a whole word/token in `text`.
 * Case-insensitive, accent-insensitive.
 */
function mentions(text: string, tool: string): boolean {
  const t = text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
  const needle = tool
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
  const re = new RegExp(`(^|[^a-z0-9_-])${escapeRegExp(needle)}([^a-z0-9_-]|$)`, "i");
  return re.test(t);
}

export function checkToolsConsistency(
  allowedTools: unknown,
  procedureText: string | undefined,
): StructuralGateResult {
  if (!Array.isArray(allowedTools)) {
    return {
      id: "S4",
      label: "Cohérence outils ↔ workflow",
      status: "fail",
      reason: "`allowed-tools` n'est pas une liste exploitable.",
      fix: "Déclare `allowed-tools` en liste YAML.",
    };
  }

  if (!procedureText || procedureText.trim().length < 10) {
    return {
      id: "S4",
      label: "Cohérence outils ↔ workflow",
      status: "fail",
      reason: "Section Procédure absente ou trop courte pour vérifier l'usage des outils.",
      fix: "Rédige les étapes de la Procédure en citant chaque outil utilisé.",
    };
  }

  const tools = allowedTools.map((t) => String(t));
  const unused = tools.filter((tool) => !mentions(procedureText, tool));

  if (unused.length > 0) {
    return {
      id: "S4",
      label: "Cohérence outils ↔ workflow",
      status: "fail",
      reason: `Outil(s) déclaré(s) jamais utilisé(s) dans la Procédure : ${unused.join(", ")}.`,
      fix: "Soit retire ces outils de allowed-tools, soit cite-les dans une étape de la Procédure.",
    };
  }

  return {
    id: "S4",
    label: "Cohérence outils ↔ workflow",
    status: "pass",
    reason: "Chaque outil déclaré est bien cité dans la Procédure.",
  };
}
