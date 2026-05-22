"""
The Gate — FastAPI entrypoint for Vercel Python serverless.

All routes live under /api/* (Vercel rewrites /api/:path → /api/index).
"""
from __future__ import annotations

import logging
import uuid
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from lib.judge import JudgeError, MistralJudge
from lib.models import SubmissionRequest, SubmissionResponse
from lib.scoring import compute_verdict
from lib.usecases import get_usecase, list_usecases

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("the-gate")

app = FastAPI(
    title="The Gate",
    description="Quality Gates for Agent Skills — CMA CGM DSI Shipping",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "service": "the-gate", "version": "0.1.0"}


@app.get("/api/usecases")
def usecases() -> list[dict]:
    return [uc.model_dump() for uc in list_usecases()]


@app.post("/api/skills/submit", response_model=SubmissionResponse)
async def submit(payload: SubmissionRequest) -> SubmissionResponse:
    usecase = get_usecase(payload.usecase_id)
    if not usecase:
        raise HTTPException(status_code=404, detail="Use case unknown")

    submission_id = uuid.uuid4().hex[:12]
    ts = datetime.now(timezone.utc).isoformat()

    layer2 = None
    layer2_error: str | None = None
    try:
        judge = MistralJudge()
        layer2 = await judge.evaluate(usecase, payload.markdown)
    except JudgeError as e:
        log.warning("judge degraded: %s", e)
        layer2_error = str(e)
    except Exception as e:
        log.exception("judge unexpected failure")
        layer2_error = f"Erreur inattendue du juge : {e}"

    verdict, label = compute_verdict(payload.layer1, layer2)

    return SubmissionResponse(
        submission_id=submission_id,
        usecase_id=payload.usecase_id,
        group_name=payload.group_name,
        ts=ts,
        layer1=payload.layer1,
        layer2=layer2,
        layer2_error=layer2_error,
        verdict=verdict,
        verdict_label=label,
    )
