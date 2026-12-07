# NetPulse Hands-on 05

FastAPI + SQLAlchemy + SQLite API with a React/TypeScript/Vite inventory dashboard.

## Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cd frontend
npm install
```

## Run

Start the backend from the project root in one terminal:

```bash
source .venv/bin/activate
python -m uvicorn app.main:app --reload
```

Start the dashboard in another terminal:

```bash
cd frontend
npm run dev
```

Swagger is at `http://127.0.0.1:8000/docs`; Vite prints the dashboard URL (normally `http://localhost:5173`).

## Seed, test, and build

```bash
python -m scripts.seed_devices
python -m scripts.seed_devices
python -m pytest -q
cd frontend && npm run build
```

The seed command is idempotent. The SQLite database is local and ignored by Git. This checkpoint intentionally keeps the React dashboard to summary cards and inventory; interactive filtering is introduced in Hands-on 06.
