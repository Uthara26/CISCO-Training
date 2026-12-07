# Hands-on 07 evidence

- `swagger-endpoints.png`, `analytics-response.png`, and `analytics-response.json`: live `/api/analytics/devices` response.
- `react-analytics-dashboard.png`: device distribution by type/status, alert totals, repeated-alert device, latest alerts, and inventory.
- `demo-seed-repeatability.png` with `demo-alert-seed-1.txt` and `demo-alert-seed-2.txt`: 4 clearly marked alerts created on first run; 0 duplicates on second run.
- `pytest-output.png`/`pytest.txt`: 4 passing tests; `build-output.png`/`frontend-build.txt`: successful production build.
- `../../NetPulse_HandsOn07_Source.zip`: verified 35-file source archive; no database, environment, dependencies, build output, or evidence screenshots are included.

The local database was backed up before seeding to `/tmp/netpulse-hands-on-07-before-demo.db`; it is not included in Git. Cleanup instructions are in the project README and target only `DEMO:%` alerts for `DEV-03`.
