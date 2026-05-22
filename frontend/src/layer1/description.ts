import type { StructuralGateResult } from "../types";

const ACTIVATION_HINTS = [
  /\bquand\b/i,
  /\blorsque\b/i,
  /\bsi\b/i,
  /\butilis(er|ez|e)\b/i,
  /\bwhen\b/i,
  /\buse when\b/i,
];

const EXCLUSION_HINTS = [
  /\bne\s+pas\b/i,
  /\bsauf\b/i,
  /\bhors\b/i,
  /\bjamais\b/i,
  /\bexcept\b/i,
  /\bdo not\b/i,
  /\bnever\b/i,
];

export function checkDescription(description: string): StructuralGateResult {
  if (!description || description.trim().length < 20) {
    return {
      id: "S3",
      label: "Description déclenchable",
      status: "fail",
      reason: "La description est trop courte (< 20 caractères).",
      fix: "Rédige une description qui précise QUAND activer et QUAND ne pas activer la skill.",
    };
  }

  const hasActivation = ACTIVATION_HINTS.some((re) => re.test(description));
  const hasExclusion = EXCLUSION_HINTS.some((re) => re.test(description));

  if (!hasActivation && !hasExclusion) {
    return {
      id: "S3",
      label: "Description déclenchable",
      status: "fail",
      reason: "La description ne décrit ni les conditions d'activation, ni les exclusions.",
      fix: "Ajoute « À utiliser quand … » et « Ne pas utiliser pour … ».",
    };
  }

  if (!hasExclusion) {
    return {
      id: "S3",
      label: "Description déclenchable",
      status: "fail",
      reason: "La description n'inclut aucune clause d'exclusion (ne pas / sauf / hors).",
      fix: "Ajoute explicitement les cas où la skill ne doit PAS être déclenchée.",
    };
  }

  if (!hasActivation) {
    return {
      id: "S3",
      label: "Description déclenchable",
      status: "fail",
      reason: "La description manque une condition d'activation claire.",
      fix: "Précise « À utiliser quand … » pour aider l'agent à savoir QUAND invoquer la skill.",
    };
  }

  return {
    id: "S3",
    label: "Description déclenchable",
    status: "pass",
    reason: "La description contient bien une activation et une exclusion.",
  };
}
