"""Layer 2 — Mistral LLM judge (single JSON-mode call).

NF5: low temperature + fixed rubric for reasonable determinism.
NF4: callers must handle JudgeError and degrade gracefully (verdict on
     structural alone, with a clear banner).
"""
from __future__ import annotations

import json
import os

from mistralai import Mistral

from .models import Layer2Result, QualitativeScore, UseCaseMeta
from .prompts import JUDGE_SYSTEM_PROMPT, build_user_message


class JudgeError(RuntimeError):
    """Raised when the judge call fails or returns invalid JSON."""


def _parse_judge_payload(payload: dict) -> Layer2Result:
    def _coerce(part: dict) -> QualitativeScore:
        return QualitativeScore(
            score=int(part.get("score", 0)),
            justification=str(part.get("justification", "")).strip()
            or "Justification absente.",
            fix=str(part.get("fix", "")).strip() or "Aucune piste fournie.",
        )

    q1 = _coerce(payload.get("q1") or {})
    q2 = _coerce(payload.get("q2") or {})
    q3 = _coerce(payload.get("q3") or {})
    total = q1.score + q2.score + q3.score
    blocking = q3.score == 0

    return Layer2Result(
        q1=q1, q2=q2, q3=q3, qualitative_total=total, blocking=blocking,
    )


class MistralJudge:
    def __init__(
        self,
        model: str | None = None,
        temperature: float | None = None,
        max_tokens: int | None = None,
    ) -> None:
        api_key = os.environ.get("MISTRAL_API_KEY")
        if not api_key:
            raise JudgeError("MISTRAL_API_KEY env var is required.")
        self.client = Mistral(api_key=api_key)
        self.model = model or os.environ.get(
            "MISTRAL_MODEL", "mistral-large-latest"
        )
        self.temperature = float(
            temperature if temperature is not None else os.environ.get(
                "JUDGE_TEMPERATURE", "0.2"
            )
        )
        self.max_tokens = int(
            max_tokens if max_tokens is not None else os.environ.get(
                "JUDGE_MAX_TOKENS", "1200"
            )
        )

    async def evaluate(
        self, usecase: UseCaseMeta, skill_markdown: str,
    ) -> Layer2Result:
        user_msg = build_user_message(
            usecase_label=f"{usecase.id} · {usecase.label}",
            scenario=usecase.scenario_summary,
            expected=usecase.expected_output,
            forbidden=usecase.forbidden,
            skill_markdown=skill_markdown,
        )

        try:
            response = await self.client.chat.complete_async(
                model=self.model,
                messages=[
                    {"role": "system", "content": JUDGE_SYSTEM_PROMPT},
                    {"role": "user", "content": user_msg},
                ],
                response_format={"type": "json_object"},
                temperature=self.temperature,
                max_tokens=self.max_tokens,
            )
        except Exception as e:
            raise JudgeError(f"Appel Mistral échoué : {e}") from e

        try:
            content = response.choices[0].message.content
        except (AttributeError, IndexError, KeyError) as e:
            raise JudgeError(f"Réponse Mistral malformée : {e}") from e

        if isinstance(content, list):
            content = "".join(
                chunk.get("text", "") if isinstance(chunk, dict) else str(chunk)
                for chunk in content
            )

        try:
            payload = json.loads(content)
        except json.JSONDecodeError as e:
            raise JudgeError(
                f"JSON du juge non parsable : {e}. Brut : {content[:200]}"
            ) from e

        return _parse_judge_payload(payload)
