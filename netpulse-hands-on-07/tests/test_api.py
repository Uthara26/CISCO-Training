import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.db.database import Base, get_session
@pytest.fixture
def client():
    e=create_engine("sqlite://",connect_args={"check_same_thread":False},poolclass=StaticPool); Base.metadata.create_all(e); S=sessionmaker(bind=e,expire_on_commit=False)
    def dep():
        s=S(); yield s; s.close()
    app.dependency_overrides[get_session]=dep
    with TestClient(app) as c: yield c
    app.dependency_overrides.clear(); Base.metadata.drop_all(e)
def payload(i="RTR-1"): return {"device_id":i,"name":"Router","device_type":"router","ip_address":"192.0.2.1"}
def test_crud_summary_alert_and_health(client):
    assert client.get("/health").json()=={"status":"ok"}; assert client.post("/devices",json=payload()).status_code==201
    assert client.get("/devices/RTR-1").status_code==200; assert client.get("/devices/summary").json()["total_devices"]==1
    assert client.patch("/devices/RTR-1/status",json={"status":"offline"}).status_code==200
    assert len(client.get("/alerts").json())==1; assert client.get("/devices/RTR-1/probe").json()["reachable"]
def test_duplicate_and_missing(client):
    client.post("/devices",json=payload()); assert client.post("/devices",json=payload()).status_code==409; assert client.get("/devices/nope").status_code==404

def test_analytics_groups_device_status_by_type(client):
    client.post("/devices",json=payload("RTR-1"))
    client.post("/devices",json={**payload("RTR-2"),"name":"Router 2","ip_address":"192.0.2.2","status":"offline"})
    result=client.get("/analytics/devices").json()
    assert result["counts_by_type_and_status"]["router"]=={"offline":1,"online":1}
    assert result["total_devices"]==2
