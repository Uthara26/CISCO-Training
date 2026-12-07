# NetPulse Hands-on 06

FastAPI + SQLAlchemy + SQLite API with React device registration and backend-driven search and filters.

## Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cd frontend
npm install
```

## Run

In separate terminals, start the backend from the project root and the frontend from `frontend/`:

```bash
source .venv/bin/activate
python -m uvicorn app.main:app --reload
```

```bash
cd frontend
npm run dev
```

Swagger is at `http://127.0.0.1:8000/docs`; Vite prints the dashboard URL.

## Validate

```bash
python -m pytest -q
cd frontend && npm run build
```

The seed command `python -m scripts.seed_devices` is repeatable. Search, status, and device-type query values are sent to the backend and can be combined; summary cards always reflect the full inventory. SQLite data stays local and is ignored by Git.
