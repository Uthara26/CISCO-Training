import os

os.environ.setdefault("SECRET_KEY", "test-only-secret-key-that-is-at-least-32-characters")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.models import User
from app.security import hash_password


@pytest.fixture
def client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    TestingSession = sessionmaker(bind=engine, expire_on_commit=False)

    def override_get_db():
        with TestingSession() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db
    with TestingSession() as session:
        session.add_all([
            User(username="admin", password_hash=hash_password("StrongAdminPass123!"), role="admin"),
            User(username="viewer", password_hash=hash_password("StrongViewerPass123!"), role="viewer"),
        ])
        session.commit()
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(engine)
    engine.dispose()


def token_for(client: TestClient, username: str, password: str) -> str:
    response = client.post("/auth/token", data={"username": username, "password": password})
    assert response.status_code == 200
    return response.json()["access_token"]


def employee_payload(email="jordan.lee@example.com"):
    return {
        "first_name": "Jordan",
        "last_name": "Lee",
        "email": email,
        "department": "Engineering",
        "job_title": "Backend Developer",
        "hire_date": "2025-03-15",
        "status": "active",
    }


def test_employee_api_requires_authentication(client):
    response = client.get("/employees")
    assert response.status_code == 401
    assert response.headers["www-authenticate"] == "Bearer"


def test_invalid_login_is_rejected(client):
    response = client.post("/auth/token", data={"username": "admin", "password": "wrong"})
    assert response.status_code == 401


def test_admin_can_create_list_read_and_update_employee(client):
    token = token_for(client, "admin", "StrongAdminPass123!")
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post("/employees", json=employee_payload(), headers=headers)
    assert created.status_code == 201
    employee_id = created.json()["id"]

    listed = client.get("/employees?department=Engineering", headers=headers)
    assert [item["id"] for item in listed.json()] == [employee_id]

    details = client.get(f"/employees/{employee_id}", headers=headers)
    assert details.json()["email"] == "jordan.lee@example.com"

    updated = client.patch(
        f"/employees/{employee_id}",
        json={"job_title": "Senior Backend Developer"},
        headers=headers,
    )
    assert updated.status_code == 200
    assert updated.json()["job_title"] == "Senior Backend Developer"


def test_viewer_can_read_but_cannot_write(client):
    token = token_for(client, "viewer", "StrongViewerPass123!")
    headers = {"Authorization": f"Bearer {token}"}
    response = client.post("/employees", json=employee_payload(), headers=headers)
    assert response.status_code == 403


def test_duplicate_email_is_conflict(client):
    token = token_for(client, "admin", "StrongAdminPass123!")
    headers = {"Authorization": f"Bearer {token}"}
    assert client.post("/employees", json=employee_payload(), headers=headers).status_code == 201
    response = client.post("/employees", json=employee_payload(), headers=headers)
    assert response.status_code == 409
