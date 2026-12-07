# Hands-on 01 evidence

- `swagger-endpoints.png`: six FastAPI operations in Swagger UI.
- `registration.png` and `registration.json`: successful live registration response.
- `offline-alerts.png` and `alerts.json`: one alert after an online-to-offline transition followed by a repeated offline update.
- `pytest-output.png` and `pytest.txt`: 7 passing service tests.

Architecture responsibilities: routes translate HTTP requests and domain errors; the service enforces duplicate IDs and status-transition rules; the in-memory repository owns device/alert storage; the event function creates and saves an offline alert through the repository.
