from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Employee, User
from app.schemas import EmployeeCreate, EmployeeResponse, EmployeeUpdate, TokenResponse
from app.security import (
    _dummy_hash,
    create_access_token,
    get_current_user,
    hash_password,
    require_admin,
    verify_password,
)

router = APIRouter()


@router.post("/auth/token", response_model=TokenResponse)
def login(
    form: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
) -> TokenResponse:
    user = db.scalar(select(User).where(User.username == form.username))
    stored_hash = user.password_hash if user else _dummy_hash
    if not verify_password(form.password, stored_hash) or user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return TokenResponse(access_token=create_access_token(user.username, user.role))


@router.get("/employees", response_model=list[EmployeeResponse])
def list_employees(
    search: str | None = Query(default=None, max_length=100),
    department: str | None = Query(default=None, max_length=100),
    employee_status: str | None = Query(default=None, alias="status", pattern="^(active|inactive)$"),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
) -> list[Employee]:
    query = select(Employee)
    if search:
        value = f"%{search.strip()}%"
        query = query.where(
            (Employee.first_name.ilike(value))
            | (Employee.last_name.ilike(value))
            | (Employee.email.ilike(value))
        )
    if department:
        query = query.where(Employee.department.ilike(department.strip()))
    if employee_status:
        query = query.where(Employee.status == employee_status)
    return list(db.scalars(query.order_by(Employee.last_name, Employee.first_name)).all())


@router.post(
    "/employees",
    response_model=EmployeeResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_employee(
    payload: EmployeeCreate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
) -> Employee:
    if db.scalar(select(Employee.id).where(Employee.email == str(payload.email))):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Employee email already exists")
    employee = Employee(**payload.model_dump())
    db.add(employee)
    db.commit()
    db.refresh(employee)
    return employee


@router.get("/employees/{employee_id}", response_model=EmployeeResponse)
def get_employee(
    employee_id: int,
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
) -> Employee:
    employee = db.get(Employee, employee_id)
    if employee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    return employee


@router.patch("/employees/{employee_id}", response_model=EmployeeResponse)
def update_employee(
    employee_id: int,
    payload: EmployeeUpdate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
) -> Employee:
    employee = db.get(Employee, employee_id)
    if employee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    changes = payload.model_dump(exclude_unset=True)
    if "email" in changes:
        changes["email"] = str(changes["email"])
        duplicate = db.scalar(
            select(Employee.id).where(
                Employee.email == changes["email"],
                Employee.id != employee_id,
            )
        )
        if duplicate:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Employee email already exists")
    for field, value in changes.items():
        setattr(employee, field, value)
    db.commit()
    db.refresh(employee)
    return employee
