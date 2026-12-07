# Hands-on 04 evidence

- `swagger-endpoints.png`: existing API operations in Swagger UI.
- `request-id-response.png` and `traced-response-headers.txt`: response includes `X-Request-ID: lab-trace-401`.
- `correlated-json-events.png` and `correlated-events.txt`: `device_status_changed`, `offline_alert_created`, and `request.completed` share that ID.
- `alert-response.png` and `alerts.json`: one alert for the online-to-offline transition; repeating offline adds none.
- `pytest-output.png` and `pytest.txt`: 5 passing tests, including exact-field masking of a fake token.

No real credentials or personal data are included.
