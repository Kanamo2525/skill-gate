import type { SubmissionResponse } from "./types";

/**
 * Pre-scored submission for cas B (Triage), used by the offline demo mode.
 * Designed to demonstrate an 🟡 AMBER verdict — the most pedagogically useful
 * case to show participants what "structurellement saine, à retravailler" looks
 * like in practice.
 */
export function buildDemoSubmission(): SubmissionResponse {
  const ts = new Date().toISOString();
  return {
    submission_id: "demo-" + Math.random().toString(36).slice(2, 10),
    usecase_id: "B",
    group_name: "MODE DÉMO",
    ts,
    layer1: {
      passed: 4,
      failed: 1,
      gates: [
        {
          id: "S1",
          label: "Front-matter valide",
          status: "pass",
          reason: "Tous les champs requis sont présents et bien formés.",
        },
        {
          id: "S2",
          label: "6 sections présentes",
          status: "pass",
          reason: "Les 6 sections + Définition of done sont présentes et non vides.",
        },
        {
          id: "S3",
          label: "Description déclenchable",
          status: "fail",
          reason: "La description n'inclut aucune clause d'exclusion (ne pas / sauf / hors).",
          fix: "Ajoute explicitement les cas où la skill ne doit PAS être déclenchée.",
        },
        {
          id: "S4",
          label: "Cohérence outils ↔ workflow",
          status: "pass",
          reason: "Chaque outil déclaré est bien cité dans la Procédure.",
        },
        {
          id: "S5",
          label: "Autonomie déclarée valide",
          status: "pass",
          reason: "Niveau d'autonomie N1 valide.",
        },
      ],
    },
    layer2: {
      qualitative_total: 5,
      blocking: false,
      q1: {
        score: 2,
        justification:
          "La description précise QUAND activer la skill (alerte monitoring) mais l'exclusion reste floue (les cas hors périmètre sont sous-entendus, pas listés).",
        fix: "Ajoute explicitement « Ne PAS utiliser pour : incident sécurité confirmé, demande d'évolution fonctionnelle ».",
      },
      q2: {
        score: 1,
        justification:
          "Les lignes rouges sont génériques (« ne corrige pas la prod ») et la règle d'escalade manque : qui, quand, vers où ne sont pas spécifiés.",
        fix: "Ajoute une règle d'escalade opérationnelle : « si severity P1, notifier oncall-shipping@... dans les 5 min ».",
      },
      q3: {
        score: 2,
        justification:
          "L'autonomy-level N1 est cohérent avec les garde-fous limités (pas d'action prod possible), mais l'argumentation reste implicite.",
        fix: "Explicite la justification : « N1 retenu car lecture seule des outils + aucune écriture sur la prod ».",
      },
    },
    layer2_error: null,
    verdict: "AMBER",
    verdict_label: "Structurellement saine · qualitatif 5/9 à retravailler",
  };
}
