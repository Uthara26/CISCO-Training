# NetPulse Hands-on 04

FastAPI + SQLAlchemy + SQLite with JSON structured logs, request tracing, and sensitive-field redaction. Persistent SQLite data stays local in the ignored `netpulse.db` file.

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
```

Requests accept a safe `X-Request-ID` or receive a generated ID. The same ID appears in response headers and JSON events such as `device_status_changed`, `offline_alert_created`, and `request.completed`. INFO records normal activity, WARNING records handled 404/409 domain errors, and ERROR records unexpected exceptions. Never log request bodies, personal data, credentials, or nested sensitive structures; exact sensitive field redaction is only a final safety net.

The project uses synchronous SQLAlchemy sessions in synchronous route functions. Although FastAPI runs as an ASGI application under Uvicorn, synchronous database work should not be placed directly in an async endpoint without an appropriate execution strategy; WSGI is the older synchronous server interface.
