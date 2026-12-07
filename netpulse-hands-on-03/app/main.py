from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from app.db.database import Base, engine
from app.routes.devices import router
from app.services.device_service import DeviceAlreadyExistsError, DeviceNotFoundError
@asynccontextmanager
async def lifespan(app):
    Base.metadata.create_all(engine); yield
app=FastAPI(title="NetPulse Hands-on 3",version="3.0.0",lifespan=lifespan); app.include_router(router)
@app.exception_handler(DeviceAlreadyExistsError)
async def duplicate(request:Request,e): return JSONResponse(status_code=409, content={"detail":f"Device {e.args[0]} already exists"})
@app.exception_handler(DeviceNotFoundError)
async def missing(request:Request,e): return JSONResponse(status_code=404, content={"detail":f"Device {e.args[0]} not found"})
