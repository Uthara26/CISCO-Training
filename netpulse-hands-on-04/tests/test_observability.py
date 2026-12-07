import json

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.database import Base, get_session
from app.logging import redact
from app.main import app


@pytest.fixture
def client():
    engine=create_engine("sqlite://",connect_args={"check_same_thread":False},poolclass=StaticPool)
    Base.metadata.create_all(engine)
    sessions=sessionmaker(bind=engine,expire_on_commit=False)
    def override_session():
        session=sessions()
        try: yield session
        finally: session.close()
    app.dependency_overrides[get_session]=override_session
    with TestClient(app) as test_client: yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(engine)
    engine.dispose()


def test_request_id_is_merged_into_json_events(client,capsys):
    response=client.get("/health",headers={"X-Request-ID":"test-request"})
    assert response.status_code==200
    assert response.headers["X-Request-ID"]=="test-request"
    output=capsys.readouterr().out
    assert '"request_id": "test-request"' in output
    assert '"event": "request.completed"' in output


def test_status_transition_correlates_one_alert(client,capsys):
    payload={"device_id":"RTR-TEST","name":"Test Router","device_type":"router","ip_address":"192.0.2.9","status":"online"}
    assert client.post("/devices",json=payload).status_code==201
    capsys.readouterr()
    response=client.patch("/devices/RTR-TEST/status",json={"status":"offline"},headers={"X-Request-ID":"lab-trace-test"})
    client.patch("/devices/RTR-TEST/status",json={"status":"offline"},headers={"X-Request-ID":"lab-trace-repeat"})
    assert response.headers["X-Request-ID"]=="lab-trace-test"
    assert len(client.get("/alerts").json())==1
    output=capsys.readouterr().out
    for event in ("device_status_changed","offline_alert_created","request.completed"):
        assert f'"event": "{event}"' in output
    assert output.count('"request_id": "lab-trace-test"')>=3


def test_sensitive_exact_fields_are_redacted():
    fields=redact(None,None,{"token":"DEMO-DO-NOT-USE","API_KEY":"fake-key","device_id":"RTR-TEST","mytoken":"safe"})
    rendered=json.dumps(fields)
    assert fields["token"]=="***" and fields["API_KEY"]=="***"
    assert "DEMO-DO-NOT-USE" not in rendered
    assert fields["device_id"]=="RTR-TEST" and fields["mytoken"]=="safe"
