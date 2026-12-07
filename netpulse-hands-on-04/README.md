# NetPulse Hands-on 04
Standalone FastAPI + SQLAlchemy 2.x + SQLite implementation of Hands-on 02.

```bash
python3 -m venv .venv && .venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn app.main:app --reload
.venv/bin/python -m pytest -q
.venv/bin/python -m examples.sqlite_crud_demo
```

Adds structlog JSON events, request IDs, redaction, and HTTPX TestClient coverage.
