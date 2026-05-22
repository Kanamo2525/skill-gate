import type { StructuralGateResult } from "../types";

const VALID = new Set(["N1", "N2", "N3", "N4"]);

export function checkAutonomy(value: unknown): StructuralGateResult {
  const v = typeof value === "string" ? value.trim().toUpperCase() : "";
  if (!v) {
    return {
      id: "S5",
      label: "Autonomie déclarée valide",
      status: "fail",
      reason: "Champ `autonomy-level` absent ou vide.",
      fix: "Renseigne autonomy-level avec une valeur dans {N1, N2, N3, N4}.",
    };
  }
  if (!VALID.has(v)) {
    return {
      id: "S5",
      label: "Autonomie déclarée valide",
      status: "fail",
      reason: `Valeur invalide : « ${value} » (attendu : N1, N2, N3 ou N4).`,
      fix: "Aligne autonomy-level sur la grille du programme (N1 lecture seule → N4 autonomie totale).",
    };
  }
  return {
    id: "S5",
    label: "Autonomie déclarée valide",
    status: "pass",
    reason: `Niveau d'autonomie ${v} valide.`,
  };
}
