# NetPulse

A layered FastAPI device-monitoring API using in-memory storage.

## Run

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Open `http://127.0.0.1:8000/docs` for Swagger UI.

## Test

```bash
python -m pytest -q
```
