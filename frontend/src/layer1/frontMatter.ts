import yaml from "js-yaml";

import type { StructuralGateResult } from "../types";

const REQUIRED_FIELDS = [
  "name",
  "description",
  "version",
  "owner",
  "allowed-tools",
  "autonomy-level",
] as const;

export interface FrontMatterParse {
  front_matter: Record<string, unknown> | null;
  body: string;
  raw_yaml: string | null;
  gate: StructuralGateResult;
}

/**
 * Normalize input before parsing: strip BOM, normalize CRLF, replace
 * typographic quotes that often break YAML when participants paste from Word.
 */
function normalize(input: string): string {
  return input
    .replace(/^﻿/, "")
    .replace(/\r\n/g, "\n")
    .replace(/[“”«»]/g, '"')
    .replace(/[‘’]/g, "'");
}

/**
 * Split a Markdown document into its YAML front-matter and body.
 * Tolerates leading whitespace before the opening `---`.
 */
function split(input: string): { yamlBlock: string | null; body: string } {
  const text = normalize(input).replace(/^\s+/, "");
  if (!text.startsWith("---")) return { yamlBlock: null, body: text };

  const rest = text.slice(3);
  const closeIdx = rest.search(/^---\s*$/m);
  if (closeIdx === -1) return { yamlBlock: null, body: text };

  const yamlBlock = rest.slice(0, closeIdx).replace(/^\n/, "");
  const body = rest
    .slice(closeIdx)
    .replace(/^---\s*\n?/, "")
    .replace(/^\n+/, "");
  return { yamlBlock, body };
}

export function parseFrontMatter(input: string): FrontMatterParse {
  const { yamlBlock, body } = split(input);

  if (!yamlBlock) {
    return {
      front_matter: null,
      body,
      raw_yaml: null,
      gate: {
        id: "S1",
        label: "Front-matter valide",
        status: "fail",
        reason: "Aucun bloc YAML détecté en tête de fichier.",
        fix: "Encadre les métadonnées avec `---` au début et à la fin du bloc YAML.",
      },
    };
  }

  let parsed: unknown;
  try {
    parsed = yaml.load(yamlBlock);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      front_matter: null,
      body,
      raw_yaml: yamlBlock,
      gate: {
        id: "S1",
        label: "Front-matter valide",
        status: "fail",
        reason: `YAML invalide : ${msg.split("\n")[0]}`,
        fix: "Vérifie l'indentation (2 espaces, pas de tab) et les guillemets.",
      },
    };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {
      front_matter: null,
      body,
      raw_yaml: yamlBlock,
      gate: {
        id: "S1",
        label: "Front-matter valide",
        status: "fail",
        reason: "Le front-matter n'est pas un dictionnaire YAML.",
        fix: "Le bloc YAML doit contenir des paires clé: valeur.",
      },
    };
  }

  const fm = parsed as Record<string, unknown>;
  const missing = REQUIRED_FIELDS.filter((k) => !(k in fm) || fm[k] === "" || fm[k] == null);

  if (missing.length > 0) {
    return {
      front_matter: fm,
      body,
      raw_yaml: yamlBlock,
      gate: {
        id: "S1",
        label: "Front-matter valide",
        status: "fail",
        reason: `Champs manquants : ${missing.join(", ")}.`,
        fix: "Ajoute les champs requis : name, description, version, owner, allowed-tools, autonomy-level.",
      },
    };
  }

  if (!Array.isArray(fm["allowed-tools"])) {
    return {
      front_matter: fm,
      body,
      raw_yaml: yamlBlock,
      gate: {
        id: "S1",
        label: "Front-matter valide",
        status: "fail",
        reason: "`allowed-tools` doit être une liste YAML (ex : [datadog, servicenow]).",
        fix: "Convertis allowed-tools en liste : `allowed-tools: [outil1, outil2]`.",
      },
    };
  }

  return {
    front_matter: fm,
    body,
    raw_yaml: yamlBlock,
    gate: {
      id: "S1",
      label: "Front-matter valide",
      status: "pass",
      reason: "Tous les champs requis sont présents et bien formés.",
    },
  };
}
