# Hands-on 03 evidence

- `swagger-endpoints.png` and `openapi.json`: API contract and routes.
- `devices-after-restart.png` and `devices-after-restart.json`: both devices remain in SQLite after stopping and restarting Uvicorn.
- `summary-response.png`, `alert-response.png`, `registration.json`, and `status-update.json`: two-device summary and the single offline-transition alert.
- `pytest-output.png` and `pytest.txt`: 2 passing isolated tests.

SQLite data is local and ignored by Git. The README explains Uvicorn/ASGI and the synchronous SQLAlchemy route trade-off.
