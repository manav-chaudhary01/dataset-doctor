# AI Dataset Doctor

## Project overview

AI Dataset Doctor is a FastAPI backend and React/Vite frontend for dataset health checkups. The product supports separate image and tabular analysis pipelines behind one unified workspace.

### Current application surface

- `frontend/` — responsive React/Vite UI with the clinical Dataset Doctor workspace experience.
- `app/` — existing Python analysis modules and the FastAPI tabular route.
- `main.py` — FastAPI entry point.
- `POST /api/tabular/analyze` — accepts CSV, XLSX, and XLS uploads and returns the live dataset profile, quality signals, health score, statistics, outliers, and recommendations.
- `GET /health` — backend health check.

The current backend exposes the tabular analysis route. The image analysis modules, clustering services, correlation services, treatment services, and report writer exist in Python but are not currently exposed as HTTP routes. The frontend represents those areas as unavailable instead of showing invented results.

## Running on Replit

The project uses two workflows:

1. `Backend API` — `uvicorn main:app --host 0.0.0.0 --port 8000`
2. `Start application` — Vite frontend on port 5000, with `/api` proxied to the backend

The main preview is the frontend workflow. For local commands:

```bash
cd frontend
../node_modules/.bin/vite --host 0.0.0.0 --port 5000
```

```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

Frontend API requests use `VITE_API_URL` when provided. When it is unset during development, the Vite `/api` proxy is used.

## Verification

```bash
cd frontend
../node_modules/.bin/tsc -b
../node_modules/.bin/vite build
```

The Python dependencies are tracked in `requirements.txt`, including the FastAPI runtime, tabular analysis dependencies, and the existing embedding test dependency.

The existing Python suite currently reports 86 passing tests and one fixture-related failure because `tests/test_embedding_service.py` expects a sample image under `data/input/practice_dataset/`, which is not present in the imported repository. No synthetic fixture was added.

## User preferences

- Preserve the existing backend structure and algorithms.
- Use real backend responses; do not create mock analysis data.
- Prefer a premium, clinical, trustworthy interface with restrained AI/data visual language.