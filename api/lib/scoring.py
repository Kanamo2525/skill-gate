"""Verdict logic combining Layer 1 (structural) + Layer 2 (qualitative).

Decisions tranchées dans l'audit PRD :
- D4 : seuil vert abaissé à 6/9 (vs 7/9 initial).
- Q3=0 force toujours 🔴 (garde-fou non négociable du programme).
- Si Layer 2 absente (échec LLM, NF4), aucun 🟢 possible → fallback 🟡 ou 🔴.
"""
from __future__ import annotations

from .models import Layer1Result, Layer2Result, Verdict

GREEN_THRESHOLD = 6  # qualitative total /9 minimum for 🟢
AMBER_MIN_QUAL = 4   # qualitative total /9 minimum for 🟡 (below = 🔴)


def compute_verdict(
    layer1: Layer1Result, layer2: Layer2Result | None,
) -> tuple[Verdict, str]:
    """Return (verdict, human-readable label).

    Rules:
      - Q3==0 (blocking) → 🔴 « Pas encore — garde-fou autonomie violé »
      - ≥2 structural fail → 🔴
      - All structural pass AND qualitative ≥ 6/9 → 🟢
      - Otherwise (≤1 structural fail OR 4≤qual<6) → 🟡
      - Qualitative < 4 → 🔴
    """
    if layer2 and layer2.blocking:
        return "RED", "Pas encore · garde-fou autonomie violé (Q3=0)"

    if layer1.failed >= 2:
        return "RED", f"Pas encore · {layer1.failed} gates structurelles échouent"

    if layer2 is None:
        if layer1.failed == 0:
            return "AMBER", "Structurellement saine · couche qualitative indisponible"
        return "AMBER", "À retravailler · 1 gate structurelle échoue (sans score qualitatif)"

    qual = layer2.qualitative_total

    if layer1.failed == 0 and qual >= GREEN_THRESHOLD:
        return "GREEN", "Fonctionnelle"

    if qual < AMBER_MIN_QUAL:
        return "RED", f"Pas encore · qualitatif {qual}/9 sous le seuil"

    if layer1.failed == 0:
        return "AMBER", f"Structurellement saine · qualitatif {qual}/9 à retravailler"

    return "AMBER", f"À retravailler · 1 gate structurelle + qualitatif {qual}/9"
