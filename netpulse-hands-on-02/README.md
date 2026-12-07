# NetPulse Hands-on 2

Python backend fundamentals project with an in-memory repository, typed Protocol, collection summary, centralized domain exceptions, and an async simulated probe.

## Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

## Run

```bash
python -m uvicorn app.main:app --reload
```

Open http://127.0.0.1:8000/docs.

## Validate

```bash
python -m pytest -q
python -m examples.async_probe_demo
```

No SQLite or database is used. Restarting Uvicorn resets all devices and alerts to an empty in-memory state.
