from fastapi import FastAPI

from app.routes import router

app = FastAPI(
    title="Employee Management System",
    description="Authenticated employee directory and administration API",
    version="1.0.0",
)
app.include_router(router)
