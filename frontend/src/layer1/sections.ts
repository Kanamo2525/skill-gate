import type { StructuralGateResult } from "../types";

const REQUIRED_SECTIONS = [
  { key: "persona", label: "Persona & sortie", aliases: ["persona", "persona & sortie", "persona et sortie"] },
  {
    key: "knowledge",
    label: "Connaissances & contexte",
    aliases: ["connaissances", "connaissances & contexte", "connaissances et contexte", "contexte"],
  },
  {
    key: "tools",
    label: "Outils & connexions",
    aliases: ["outils", "outils & connexions", "outils et connexions"],
  },
  { key: "procedure", label: "Procédure", aliases: ["procedure", "procédure", "workflow"] },
  {
    key: "redlines",
    label: "Lignes rouges & escalade",
    aliases: [
      "lignes rouges",
      "lignes rouges & escalade",
      "lignes rouges et escalade",
      "garde-fous",
      "guardrails",
    ],
  },
  { key: "references", label: "Références", aliases: ["references", "références"] },
  {
    key: "dod",
    label: "Définition of done",
    aliases: [
      "definition of done",
      "définition of done",
      "definition de done",
      "dod",
      "done",
    ],
  },
] as const;

export interface SectionMap {
  [key: string]: string; // normalized key -> raw section text
}

/**
 * Strip accents and lowercase a heading title to compare against aliases.
 */
function norm(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Split a Markdown body into sections keyed by their `## title`.
 * Returns a map from heading-norm to content text. Heading depth: any of ##/###.
 */
export function splitSections(body: string): { headings: { title: string; content: string }[] } {
  const lines = body.split("\n");
  const headings: { title: string; content: string }[] = [];
  let current: { title: string; content: string[] } | null = null;

  for (const line of lines) {
    const m = /^#{2,3}\s+(.+?)\s*$/.exec(line);
    if (m) {
      if (current) headings.push({ title: current.title, content: current.content.join("\n").trim() });
      current = { title: m[1], content: [] };
    } else if (current) {
      current.content.push(line);
    }
  }
  if (current) headings.push({ title: current.title, content: current.content.join("\n").trim() });

  return { headings };
}

export function checkSections(body: string): {
  gate: StructuralGateResult;
  sections: SectionMap;
} {
  const { headings } = splitSections(body);
  const normalized = headings.map((h) => ({ ...h, norm: norm(h.title) }));

  const sections: SectionMap = {};
  const missing: string[] = [];
  const empty: string[] = [];

  for (const req of REQUIRED_SECTIONS) {
    const found = normalized.find((h) => req.aliases.some((a) => h.norm === a || h.norm.startsWith(a)));
    if (!found) {
      missing.push(req.label);
      continue;
    }
    sections[req.key] = found.content;
    if (!found.content || found.content.length < 10) {
      empty.push(req.label);
    }
  }

  if (missing.length > 0) {
    return {
      sections,
      gate: {
        id: "S2",
        label: "6 sections présentes",
        status: "fail",
        reason: `Sections manquantes : ${missing.join(" · ")}.`,
        fix: "Ajoute les titres `##` manquants avec un contenu non vide.",
      },
    };
  }

  if (empty.length > 0) {
    return {
      sections,
      gate: {
        id: "S2",
        label: "6 sections présentes",
        status: "fail",
        reason: `Sections vides ou trop courtes : ${empty.join(" · ")}.`,
        fix: "Chaque section doit contenir au moins une phrase opérationnelle.",
      },
    };
  }

  return {
    sections,
    gate: {
      id: "S2",
      label: "6 sections présentes",
      status: "pass",
      reason: "Les 6 sections + Définition of done sont présentes et non vides.",
    },
  };
}
