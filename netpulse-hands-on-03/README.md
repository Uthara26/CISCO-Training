# NetPulse Hands-on 03

Standalone FastAPI + SQLAlchemy + SQLite implementation of Hands-on 02. SQLite data persists in `netpulse.db`, which is local and ignored by Git.

## Run

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

Open `http://127.0.0.1:8000/docs` for the API.

## Validate

```bash
python -m pytest -q
python -m examples.sqlite_crud_demo
```

Uvicorn serves the FastAPI application through ASGI, which supports asynchronous endpoints such as the simulated probe. WSGI is the older synchronous Python web-server interface. Database routes use synchronous SQLAlchemy sessions, so those route functions remain synchronous rather than blocking an async event loop.
