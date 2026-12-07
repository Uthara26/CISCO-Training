# Hands-on 02 evidence

- `swagger-endpoints.png`: original API plus summary and simulated probe operations.
- `device-1-response.png`, `device-2-response.png`, `summary-response.png`, `alert-response.png`, and `probe-response.png`: live API results for two devices, one offline alert, and a simulated probe.
- `async-probe-output.png` and `async-probe-demo.txt`: sequential versus concurrent simulated I/O output.
- `pytest-output.png` and `pytest.txt`: 4 passing tests.

The simulated probe is non-mutating; in-memory state resets when the process restarts. The root repository commit records the source version used for this evidence.
