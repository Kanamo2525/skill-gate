"""In-memory session store for facilitator view.

Tradeoff explicite (atelier 40 min) :
- Vercel serverless = stateless ; cette mémoire vit seulement aussi longtemps
  que le container reste warm (typiquement 10-15 min d'inactivité).
- Atelier en charge = container reste warm ≈ tout du long.
- Si cold-start au milieu, l'historique facilitateur est perdu MAIS chaque
  sous-groupe garde sa propre history localStorage côté browser (étape 5).
- Hardening prod : remplacer par Vercel KV (Upstash Redis) — l'interface ici
  est volontairement minimaliste pour faciliter le swap.
"""
from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone
from threading import Lock

from .models import SessionInfo, SubmissionResponse

_SESSIONS: dict[str, SessionInfo] = {}
_SUBMISSIONS: dict[str, list[SubmissionResponse]] = {}
_LOCK = Lock()
_TTL = timedelta(hours=4)


def _gc() -> None:
    """Purge sessions older than TTL. Must be called under lock."""
    now = datetime.now(timezone.utc)
    dead = [sid for sid, info in _SESSIONS.items() if now - info.created_at > _TTL]
    for sid in dead:
        _SESSIONS.pop(sid, None)
        _SUBMISSIONS.pop(sid, None)


def create_session(label: str | None = None) -> SessionInfo:
    with _LOCK:
        _gc()
        sid = uuid.uuid4().hex[:10]
        info = SessionInfo(
            session_id=sid,
            label=label,
            created_at=datetime.now(timezone.utc),
        )
        _SESSIONS[sid] = info
        _SUBMISSIONS[sid] = []
        return info


def get_session(session_id: str) -> SessionInfo | None:
    with _LOCK:
        _gc()
        return _SESSIONS.get(session_id)


def add_submission(session_id: str, submission: SubmissionResponse) -> bool:
    """Returns True if the session exists and the submission was stored."""
    with _LOCK:
        _gc()
        if session_id not in _SESSIONS:
            return False
        _SUBMISSIONS.setdefault(session_id, []).append(submission)
        return True


def list_submissions(session_id: str) -> list[SubmissionResponse]:
    with _LOCK:
        _gc()
        return list(_SUBMISSIONS.get(session_id, []))
