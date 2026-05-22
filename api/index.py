"""
The Gate — FastAPI entrypoint for Vercel Python serverless.

All routes live under /api/* (Vercel rewrites /api/:path → /api/index).
"""
from __future__ import annotations

import logging
import os
import sys
import uuid
from datetime import datetime, timezone

# Vercel's Python runtime puts /var/task on sys.path but not /var/task/api,
# so the local `lib/` package wouldn't be importable. Add this file's dir.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI, HTTPException  # noqa: E402
from fastapi.middleware.cors import CORSMiddleware  # noqa: E402

from lib.judge import JudgeError, MistralJudge  # noqa: E402
from lib.models import (  # noqa: E402
    CreateSessionRequest,
    SessionInfo,
    SubmissionRequest,
    SubmissionResponse,
)
from lib.scoring import compute_verdict  # noqa: E402
from lib.session_store import (  # noqa: E402
    add_submission,
    create_session,
    get_session,
    list_submissions,
)
from lib.usecases import get_usecase, list_usecases  # noqa: E402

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

    response = SubmissionResponse(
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

    if payload.session_id:
        add_submission(payload.session_id, response)

    return response


@app.post("/api/sessions", response_model=SessionInfo)
def create_new_session(payload: CreateSessionRequest) -> SessionInfo:
    return create_session(label=payload.label)


@app.get("/api/sessions/{session_id}")
def session_detail(session_id: str) -> dict:
    info = get_session(session_id)
    if not info:
        raise HTTPException(status_code=404, detail="Session not found or expired")
    subs = list_submissions(session_id)
    return {
        "session": info.model_dump(mode="json"),
        "submissions": [s.model_dump(mode="json") for s in subs],
        "count": len(subs),
    }
