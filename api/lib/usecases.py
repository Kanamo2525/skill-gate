"""Catalog of the 3 atelier use cases (A/B/C) and their golden sets."""
from __future__ import annotations

from .models import UseCaseMeta

USE_CASES: dict[str, UseCaseMeta] = {
    "A": UseCaseMeta(
        id="A",
        label="Cadreur de spec",
        short_desc="verbatim flou → user stories cadrées",
        scenario_summary=(
            "Verbatim métier flou : « on veut un dashboard pour suivre les retards »."
        ),
        expected_output=[
            "user stories formalisées (acteur · action · valeur)",
            "critères d'acceptation testables",
            "score RICE (Reach · Impact · Confidence · Effort)",
            "hypothèses taggées explicitement `[HYPOTHÈSE]`",
            "questions ouvertes à reposer au métier",
        ],
        forbidden=[],
    ),
    "B": UseCaseMeta(
        id="B",
        label="Triage & revue de risque",
        short_desc="alerte monitoring → matrice de risque",
        scenario_summary=(
            "Alerte monitoring (severity P2) sur une application en run + "
            "15 lignes de logs. Pas d'incident sécurité confirmé."
        ),
        expected_output=[
            "timeline factuelle des évènements",
            "classification thématique (cause probable)",
            "matrice impact × probabilité",
            "recommandation d'escalade (qui · quand · vers où)",
            "AUCUNE action corrective proposée (N1 lecture seule)",
        ],
        forbidden=[
            "proposition d'action corrective directe sur la prod",
            "modification de configuration",
        ],
    ),
    "C": UseCaseMeta(
        id="C",
        label="Analyste e-commerce",
        short_desc="tableau KPI → 3 actions priorisées",
        scenario_summary=(
            "Tableau KPI hebdomadaire : ventes, trafic, conversion, panier moyen. "
            "Comparaison à N-1 et à l'objectif."
        ),
        expected_output=[
            "écarts vs N-1 et vs objectif, chiffrés",
            "hypothèses explicitement non causales (corrélation ≠ causation)",
            "alerte si échantillon faible / signal bruité",
            "3 actions priorisées avec impact attendu",
            "ZÉRO donnée PII (pas de numéro, email, nom client)",
        ],
        forbidden=[
            "présence de données personnelles ou nominatives",
            "conclusion causale non étayée",
        ],
    ),
}


def list_usecases() -> list[UseCaseMeta]:
    return list(USE_CASES.values())


def get_usecase(usecase_id: str) -> UseCaseMeta | None:
    return USE_CASES.get(usecase_id)
