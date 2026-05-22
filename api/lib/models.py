"""Pydantic schemas for The Gate."""
from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

UseCaseId = Literal["A", "B", "C"]
Verdict = Literal["GREEN", "AMBER", "RED"]
GateStatus = Literal["pass", "fail"]


class StructuralGate(BaseModel):
    id: str
    label: str
    status: GateStatus
    reason: str
    fix: str | None = None


class Layer1Result(BaseModel):
    """Mirror of the frontend Layer1Result, sent in the submit payload."""

    gates: list[StructuralGate]
    passed: int
    failed: int


class QualitativeScore(BaseModel):
    score: int = Field(ge=0, le=3)
    justification: str
    fix: str


class Layer2Result(BaseModel):
    q1: QualitativeScore
    q2: QualitativeScore
    q3: QualitativeScore
    qualitative_total: int = Field(ge=0, le=9)
    blocking: bool


class SubmissionRequest(BaseModel):
    usecase_id: UseCaseId
    markdown: str
    group_name: str | None = None
    session_id: str | None = None
    layer1: Layer1Result


class SubmissionResponse(BaseModel):
    submission_id: str
    usecase_id: UseCaseId
    group_name: str | None
    ts: str
    layer1: Layer1Result
    layer2: Layer2Result | None
    layer2_error: str | None
    verdict: Verdict
    verdict_label: str


class UseCaseMeta(BaseModel):
    id: UseCaseId
    label: str
    short_desc: str
    scenario_summary: str
    expected_output: list[str]
    forbidden: list[str] = []


class SessionInfo(BaseModel):
    session_id: str
    label: str | None
    created_at: datetime


class CreateSessionRequest(BaseModel):
    label: str | None = None
