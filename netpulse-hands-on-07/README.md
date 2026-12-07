# NetPulse Hands-on 07

FastAPI + SQLAlchemy + SQLite analytics API with a React dashboard. Analytics are read-only and use real aggregate and alert data.

## Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cd frontend
npm install
```

## Run

Start the API from the project root and the frontend from `frontend/`, in separate terminals:

```bash
source .venv/bin/activate
python -m uvicorn app.main:app --reload
```

```bash
cd frontend
npm run dev
```

Swagger is at `http://127.0.0.1:8000/docs`; Vite prints the dashboard URL. Analytics are available at `/api/analytics/devices`.

## Demo, test, and build

```bash
python -m scripts.seed_devices
python -m scripts.seed_demo_alerts
python -m scripts.seed_demo_alerts
python -m pytest -q
cd frontend && npm run build
```

Both seed commands are idempotent. The alert command adds four messages prefixed `DEMO:` for the seeded `DEV-03` device. To clean up only those demonstration rows after backing up `netpulse.db`, delete from `alerts` where `device_id = 'DEV-03'` and `message LIKE 'DEMO:%'`. Do not delete other alert or device records. SQLite files and local backups are excluded from Git.
