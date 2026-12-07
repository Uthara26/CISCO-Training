# Employee Management System: MySQL + HTTP Basic

A minimal FastAPI CRUD API that checks HTTP Basic credentials directly against a MySQL `users` table. This is a separate classroom example; the parent project retains the JWT/Argon2 implementation.

> **Demo-only security:** The requested behavior compares the supplied password with the `users.password` value directly. This requires plaintext passwords in MySQL and is unsafe for real systems. Do not use this variant with real accounts, production data, or on an untrusted network. Prefer the parent JWT/Argon2 project for real applications.

## MySQL setup

Create a local database and a `users` table with `username` and `password` columns, then add a throwaway demo account. For example, from a local MySQL client:

```sql
CREATE DATABASE employee_management;
USE employee_management;
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(80) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);
INSERT INTO users (username, password) VALUES ('demo-admin', 'local-demo-only');
```

The plaintext SQL above is deliberately only for local disposable demo data.

## Run

```bash
cd employee-management-system/mysql-basic-auth
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `.env` with the local MySQL connection values. Do not commit `.env`.

Run the API:

```bash
uvicorn main:app --reload
```

Open the employee directory at `http://127.0.0.1:8000/`. Only credentials verified against the MySQL `users` table can enter; each employee request is also authenticated. Swagger UI is available at `http://127.0.0.1:8000/docs`. Missing or invalid credentials return HTTP 401 with `{"detail":"Invalid credentials"}`.

## Routes

- `GET /employees`: list employees; optional `department` and `status` filters.
- `POST /employees`: create an employee.
- `GET /employees/{employee_id}`: read one employee.
- `PUT /employees/{employee_id}`: update an employee.
- `DELETE /employees/{employee_id}`: delete an employee.

The `employees` table is created on first successful CRUD access. The existing MySQL `users` table must already exist.

## Test

```bash
pytest -q
```

Tests use a mocked MySQL connector and do not require a MySQL server.
