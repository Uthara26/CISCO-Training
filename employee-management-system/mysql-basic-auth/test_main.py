from datetime import date

import mysql.connector
import pytest
from fastapi.testclient import TestClient

import main


class FakeStore:
    def __init__(self):
        self.users = {"demo-admin": "local-demo-only"}
        self.employees = {}
        self.next_id = 1


class FakeCursor:
    def __init__(self, store, dictionary=False):
        self.store = store
        self.dictionary = dictionary
        self.rows = []
        self.lastrowid = None

    def execute(self, query, params=()):
        normalized = " ".join(query.split()).lower()
        if normalized.startswith("create table"):
            return
        if normalized.startswith("select password from users"):
            password = self.store.users.get(params[0])
            self.rows = [{"password": password}] if password is not None else []
        elif normalized.startswith("insert into employees"):
            first_name, last_name, email, department, job_title, hire_date, state = params
            if any(row["email"] == email for row in self.store.employees.values()):
                raise mysql.connector.IntegrityError("duplicate email")
            self.lastrowid = self.store.next_id
            self.store.next_id += 1
            self.store.employees[self.lastrowid] = {
                "id": self.lastrowid,
                "first_name": first_name,
                "last_name": last_name,
                "email": email,
                "department": department,
                "job_title": job_title,
                "hire_date": hire_date,
                "status": state,
            }
        elif normalized.startswith("select id,") and "where id = %s" in normalized:
            row = self.store.employees.get(params[0])
            self.rows = [row.copy()] if row else []
        elif normalized.startswith("select id,"):
            rows = list(self.store.employees.values())
            if "where department = %s" in normalized:
                rows = [row for row in rows if row["department"] == params[0]]
            if "status = %s" in normalized:
                value_index = 1 if "department = %s" in normalized else 0
                rows = [row for row in rows if row["status"] == params[value_index]]
            self.rows = [row.copy() for row in rows]
        elif normalized.startswith("update employees set"):
            assignment = query.split("WHERE")[0].split("SET", 1)[1]
            fields = [part.split("=")[0].strip() for part in assignment.split(",")]
            employee_id = params[-1]
            for field, value in zip(fields, params[:-1]):
                self.store.employees[employee_id][field] = value
        elif normalized.startswith("delete from employees"):
            self.store.employees.pop(params[0], None)
        else:
            raise AssertionError(f"Unexpected SQL in test fake: {query}")

    def fetchone(self):
        return self.rows[0] if self.rows else None

    def fetchall(self):
        return self.rows

    def close(self):
        pass


class FakeConnection:
    def __init__(self, store):
        self.store = store

    def cursor(self, dictionary=False):
        return FakeCursor(self.store, dictionary=dictionary)

    def commit(self):
        pass

    def rollback(self):
        pass

    def close(self):
        pass


@pytest.fixture

def client(monkeypatch):
    store = FakeStore()
    monkeypatch.setattr(main.mysql.connector, "connect", lambda **kwargs: FakeConnection(store))
    return TestClient(main.app)


def test_frontend_is_available_without_authentication(client):
    response = client.get("/")
    assert response.status_code == 200
    assert 'id="login-form"' in response.text
    assert client.get("/static/app.js").status_code == 200


def test_missing_or_invalid_basic_credentials_return_401(client):
    payload = {
        "first_name": "Jordan",
        "last_name": "Lee",
        "email": "jordan.lee@example.com",
        "department": "Engineering",
        "job_title": "Developer",
        "hire_date": "2025-03-15",
    }
    requests = [
        client.get("/employees"),
        client.post("/employees", json=payload),
        client.get("/employees/1"),
        client.put("/employees/1", json={"job_title": "Lead"}),
        client.delete("/employees/1"),
    ]
    requests += [
        client.get("/employees", auth=("demo-admin", "wrong-password")),
        client.post("/employees", json=payload, auth=("demo-admin", "wrong-password")),
        client.get("/employees/1", auth=("demo-admin", "wrong-password")),
        client.put("/employees/1", json={"job_title": "Lead"}, auth=("demo-admin", "wrong-password")),
        client.delete("/employees/1", auth=("demo-admin", "wrong-password")),
    ]
    for response in requests:
        assert response.status_code == 401
        assert response.json()["detail"] == "Invalid credentials"
        assert response.headers["www-authenticate"] == "Basic"


def test_valid_basic_credentials_can_use_all_crud_routes(client):
    auth = ("demo-admin", "local-demo-only")
    payload = {
        "first_name": "Jordan",
        "last_name": "Lee",
        "email": "jordan.lee@example.com",
        "department": "Engineering",
        "job_title": "Developer",
        "hire_date": "2025-03-15",
        "status": "active",
    }

    created = client.post("/employees", json=payload, auth=auth)
    assert created.status_code == 201
    employee_id = created.json()["id"]

    assert client.get("/employees", auth=auth).json()[0]["id"] == employee_id
    assert client.get(f"/employees/{employee_id}", auth=auth).status_code == 200
    updated = client.put(
        f"/employees/{employee_id}",
        json={"job_title": "Senior Developer"},
        auth=auth,
    )
    assert updated.status_code == 200
    assert updated.json()["job_title"] == "Senior Developer"
    assert client.delete(f"/employees/{employee_id}", auth=auth).status_code == 204
    assert client.get(f"/employees/{employee_id}", auth=auth).status_code == 404


def test_list_filters_are_applied(client):
    auth = ("demo-admin", "local-demo-only")
    payload = {
        "first_name": "Jordan",
        "last_name": "Lee",
        "email": "jordan.lee@example.com",
        "department": "Engineering",
        "job_title": "Developer",
        "hire_date": "2025-03-15",
        "status": "active",
    }
    client.post("/employees", json=payload, auth=auth)
    assert len(client.get("/employees?department=Engineering&status=active", auth=auth).json()) == 1
    assert client.get("/employees?department=Sales", auth=auth).json() == []
