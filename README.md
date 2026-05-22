# The Gate — Quality Gates for Agent Skills

POC démo : plateforme de vérification des skills d'agent pour le programme
**AI-4-IS** (atelier « Définir une skill d'agent »). Juge un fichier
`SKILL.md` via 3 couches de Quality Gates et rend un verdict en 3 couleurs
🟢 / 🟡 / 🔴.

## Stack

- **Frontend** : React 18 · Vite · TypeScript · gray-matter + js-yaml (couche 1)
- **Backend** : FastAPI · Python 3.12 · Mistral (`mistral-large-latest`) — déployé en Vercel Python serverless function
- **Hébergement** : Vercel (team `kristyan`)

## Architecture des Quality Gates

| Couche | Implémentation | Latence cible |
|---|---|---|
| **1 — Structurelle** (S1-S5) | JS pur côté frontend (gray-matter, js-yaml, regex) | < 1 s |
| **2 — Qualitative** (Q1-Q3, score /9) | Mistral JSON mode, `temperature=0.2` | < 90 s |
| **3 — Fonctionnelle** (golden set) | 2e appel Mistral + checklist (optionnel v0.1) | désactivée par défaut |

## Développement local

```bash
# 1. Installer Vercel CLI si pas déjà fait
npm i -g vercel

# 2. Récupérer les env vars depuis Vercel
vercel env pull .env.local

# 3. Lancer le dev server (Vite + Python serverless émulé)
vercel dev
```

→ ouvre **http://localhost:3000**

## Déploiement

Tout push sur `main` déclenche un deploy production automatique sur Vercel.
Les PR créent des previews déployées avec leur propre URL.

Manuellement :
```bash
vercel deploy            # preview
vercel deploy --prod     # production
```

## Cas d'usage atelier

| Cas | Skill candidate | Sortie attendue |
|---|---|---|
| **A** | Cadreur de spec | user stories · RICE · hypothèses |
| **B** | Triage & revue de risque | timeline · matrice impact×proba · escalade |
| **C** | Analyste e-commerce | écarts · 3 actions · zéro PII |

## Endpoints (cible)

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/usecases` | Métadonnées cas A/B/C |
| POST | `/api/skills/submit` | Soumet un `SKILL.md`, retourne le verdict complet |
| GET | `/api/session/submissions` | Vue facilitateur |
| POST | `/api/skills/demo` | Mode démo offline (cas B pré-scoré) |

> **Note** : WebSocket initialement prévu remplacé par POST sync — Vercel
> serverless ne supporte pas les connexions WS persistantes. Le juge Mistral
> renvoie un seul JSON, le passage POST est sans perte (juste un skeleton
> loader côté UI pendant l'attente).

## Roadmap

1. **Étape 1 — Scaffolding** ✅
2. **Étape 2** — Couche 1 frontend (`layer1/*`) + SkillEditor
3. **Étape 3** — Golden sets + UseCasePicker câblé
4. **Étape 4** — `api/judge.py` (Mistral JSON) + scoring + POST endpoint
5. **Étape 5** — GateScoreCard + GateDetailPanel + delta
6. **Étape 6** — session_store + FacilitatorView
7. **Étape 7** — Mode démo + fallback NF4
8. **Étape 8** — Tests de charge + dry-run

## Structure

```
skill-gate/
├── api/
│   ├── index.py             ← FastAPI ASGI app, déployée en Vercel function
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx          ← topbar « The Gate » + UseCasePicker A/B/C
│   │   ├── layer1/          ← (étape 2) couche 1 JS
│   │   ├── components/      ← (étape 2+) SkillEditor, GateScoreCard, etc.
│   │   └── styles/global.css← palette CMA CGM
│   └── public/cmacgm-logo.png
├── vercel.json              ← build + functions + rewrites
├── .env.example
└── .gitignore
```
