"""
The Gate — FastAPI entrypoint for Vercel Python serverless.

Plateforme de vérification des skills d'agent (programme AI-4-IS).
Quality Gates structurelles (couche 1, JS frontend) + qualitatives (couche 2, Mistral)
+ fonctionnelles (couche 3, golden set, optionnelle).

Vercel detects this file under /api and exposes the `app` ASGI object.
All routes live under /api/* (Vercel rewrites all /api/:path to this function).
"""
from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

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
