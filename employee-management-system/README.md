# Employee Management System

A small authenticated FastAPI employee directory with SQLite storage. It provides four employee operations (list, create, read one, and update) plus a token endpoint. Reads require a bearer token; create/update require the `admin` role. Passwords are hashed with Argon2 via `pwdlib`; access tokens are signed JWTs with a short expiration.

For the separately requested MySQL + HTTP Basic classroom variant, see [mysql-basic-auth](mysql-basic-auth/README.md). It is isolated from this JWT/Argon2 implementation.

## Setup

```bash
cd employee-management-system
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
```

Edit `.env` and set `SECRET_KEY` to a unique value with at least 32 characters. Generate one with:

```bash
python -c 'import secrets; print(secrets.token_urlsafe(48))'
```

Initialize storage and create an administrator interactively. The password is entered through a hidden prompt and is never stored in source code:

```bash
python -m app.init_db
python -m app.create_admin
```

## Run

```bash
python -m uvicorn app.main:app --reload
```

Open `http://127.0.0.1:8000/docs`. Use `POST /auth/token` with the admin username/password, then click **Authorize** and enter the returned bearer token.

## API

- `POST /auth/token`: authenticate and issue a short-lived access token.
- `GET /employees`: list employees; optional `search`, `department`, and `status` filters.
- `POST /employees`: create an employee (admin only).
- `GET /employees/{employee_id}`: read an employee.
- `PATCH /employees/{employee_id}`: update employee fields (admin only).

## Tests

```bash
python -m pytest -q
```

Tests use an isolated in-memory SQLite database and verify authentication, role checks, and employee operations. The local `.env` and `employees.db` are ignored by Git; do not commit secrets or real employee data.
