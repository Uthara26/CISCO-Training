from fastapi.testclient import TestClient
from app.main import app
def test_request_id_and_json_api():
    with TestClient(app) as c:
        r=c.get("/health",headers={"X-Request-ID":"test-request"})
        assert r.status_code==200 and r.headers["X-Request-ID"]=="test-request"
