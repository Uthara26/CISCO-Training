import os
import secrets
from collections.abc import Generator
from datetime import date
from pathlib import Path
from typing import Annotated, Literal

import mysql.connector
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Query, Response, Security, status
from fastapi.responses import FileResponse
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field, model_validator

load_dotenv()

app = FastAPI(
    title="Employee Management System (MySQL Basic Auth)",
    description="Classroom example: MySQL-backed HTTP Basic authentication and employee CRUD.",
    version="1.0.0",
)
basic_auth = HTTPBasic(auto_error=False)
STATIC_DIR = Path(__file__).parent / "static"
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/", include_in_schema=False)
def frontend() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")


class EmployeeCreate(BaseModel):
    first_name: str = Field(min_length=1, max_length=80)
    last_name: str = Field(min_length=1, max_length=80)
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=255)
    department: str = Field(min_length=1, max_length=100)
    job_title: str = Field(min_length=1, max_length=100)
    hire_date: date
    status: Literal["active", "inactive"] = "active"


class EmployeeUpdate(BaseModel):
    first_name: str | None = Field(default=None, min_length=1, max_length=80)
    last_name: str | None = Field(default=None, min_length=1, max_length=80)
    email: str | None = Field(default=None, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=255)
    department: str | None = Field(default=None, min_length=1, max_length=100)
    job_title: str | None = Field(default=None, min_length=1, max_length=100)
    hire_date: date | None = None
    status: Literal["active", "inactive"] | None = None

    @model_validator(mode="after")
    def require_fields(self):
        if not self.model_fields_set:
            raise ValueError("Provide at least one field to update")
        if any(getattr(self, name) is None for name in self.model_fields_set):
            raise ValueError("Updated fields cannot be null")
        return self


class EmployeeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    first_name: str
    last_name: str
    email: str
    department: str
    job_title: str
    hire_date: date
    status: Literal["active", "inactive"]


def open_mysql_connection():
    try:
        return mysql.connector.connect(
            host=os.getenv("MYSQL_HOST", "127.0.0.1"),
            port=int(os.getenv("MYSQL_PORT", "3306")),
            database=os.getenv("MYSQL_DATABASE", "employee_management"),
            user=os.getenv("MYSQL_USER", "employee_api"),
            password=os.getenv("MYSQL_PASSWORD", ""),
            connection_timeout=5,
        )
    except (mysql.connector.Error, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="MySQL database is unavailable or misconfigured",
        ) from exc


def require_valid_credentials(
    credentials: Annotated[HTTPBasicCredentials | None, Security(basic_auth)],
) -> str:
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid credentials",
        headers={"WWW-Authenticate": "Basic"},
    )
    if credentials is None:
        raise unauthorized

    connection = open_mysql_connection()
    try:
        cursor = connection.cursor(dictionary=True)
        try:
            cursor.execute(
                "SELECT password FROM users WHERE username = %s LIMIT 1",
                (credentials.username,),
            )
            user = cursor.fetchone()
        finally:
            cursor.close()
    except mysql.connector.Error as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication database query failed",
        ) from exc
    finally:
        connection.close()

    # This direct comparison is deliberately retained for the requested classroom demo only.
    if user is None or not secrets.compare_digest(credentials.password, str(user["password"])):
        raise unauthorized
    return credentials.username


def get_employee_db(
    _username: Annotated[str, Depends(require_valid_credentials)],
) -> Generator[mysql.connector.MySQLConnection, None, None]:
    connection = open_mysql_connection()
    try:
        cursor = connection.cursor()
        try:
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS employees (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    first_name VARCHAR(80) NOT NULL,
                    last_name VARCHAR(80) NOT NULL,
                    email VARCHAR(255) NOT NULL UNIQUE,
                    department VARCHAR(100) NOT NULL,
                    job_title VARCHAR(100) NOT NULL,
                    hire_date DATE NOT NULL,
                    status ENUM('active', 'inactive') NOT NULL DEFAULT 'active'
                )
                """
            )
            connection.commit()
        finally:
            cursor.close()
        yield connection
    finally:
        connection.close()


DbConnection = Annotated[mysql.connector.MySQLConnection, Depends(get_employee_db)]


@app.get("/employees", response_model=list[EmployeeResponse])
def list_employees(
    db: DbConnection,
    department: str | None = Query(default=None, max_length=100),
    employee_status: Literal["active", "inactive"] | None = Query(default=None, alias="status"),
) -> list[dict]:
    conditions = []
    values: list[str] = []
    if department:
        conditions.append("department = %s")
        values.append(department)
    if employee_status:
        conditions.append("status = %s")
        values.append(employee_status)
    where = f" WHERE {' AND '.join(conditions)}" if conditions else ""
    cursor = db.cursor(dictionary=True)
    try:
        cursor.execute(
            "SELECT id, first_name, last_name, email, department, job_title, hire_date, status "
            f"FROM employees{where} ORDER BY last_name, first_name",
            tuple(values),
        )
        return cursor.fetchall()
    finally:
        cursor.close()


@app.post("/employees", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
def create_employee(payload: EmployeeCreate, db: DbConnection) -> dict:
    cursor = db.cursor()
    try:
        cursor.execute(
            "INSERT INTO employees "
            "(first_name, last_name, email, department, job_title, hire_date, status) "
            "VALUES (%s, %s, %s, %s, %s, %s, %s)",
            tuple(payload.model_dump().values()),
        )
        db.commit()
        employee_id = cursor.lastrowid
    except mysql.connector.IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Employee email already exists") from exc
    finally:
        cursor.close()

    return get_employee_row(db, employee_id)


def get_employee_row(db, employee_id: int) -> dict:
    cursor = db.cursor(dictionary=True)
    try:
        cursor.execute(
            "SELECT id, first_name, last_name, email, department, job_title, hire_date, status "
            "FROM employees WHERE id = %s",
            (employee_id,),
        )
        employee = cursor.fetchone()
    finally:
        cursor.close()
    if employee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    return employee


@app.get("/employees/{employee_id}", response_model=EmployeeResponse)
def read_employee(employee_id: int, db: DbConnection) -> dict:
    return get_employee_row(db, employee_id)


@app.put("/employees/{employee_id}", response_model=EmployeeResponse)
def update_employee(employee_id: int, payload: EmployeeUpdate, db: DbConnection) -> dict:
    get_employee_row(db, employee_id)
    changes = payload.model_dump(exclude_unset=True)
    assignments = ", ".join(f"{field} = %s" for field in changes)
    values = tuple(changes.values()) + (employee_id,)
    cursor = db.cursor()
    try:
        cursor.execute(f"UPDATE employees SET {assignments} WHERE id = %s", values)
        db.commit()
    except mysql.connector.IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Employee email already exists") from exc
    finally:
        cursor.close()
    return get_employee_row(db, employee_id)


@app.delete("/employees/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_employee(employee_id: int, db: DbConnection) -> Response:
    get_employee_row(db, employee_id)
    cursor = db.cursor()
    try:
        cursor.execute("DELETE FROM employees WHERE id = %s", (employee_id,))
        db.commit()
    finally:
        cursor.close()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
