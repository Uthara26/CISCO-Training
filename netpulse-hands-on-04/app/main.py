from contextlib import asynccontextmanager
from uuid import uuid4
import structlog
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from app.db.database import Base, engine
from app.logging import configure_logging
from app.routes.devices import router
from app.services.device_service import DeviceAlreadyExistsError, DeviceNotFoundError
log=structlog.get_logger()
@asynccontextmanager
async def lifespan(app): Base.metadata.create_all(engine); configure_logging(); yield
app=FastAPI(title="NetPulse Hands-on 4",version="4.0.0",lifespan=lifespan); app.include_router(router)
@app.middleware("http")
async def request_context(request:Request,call_next):
    rid=request.headers.get("X-Request-ID",str(uuid4())); request.state.request_id=rid
    with structlog.contextvars.bound_contextvars(request_id=rid,method=request.method,path=request.url.path):
        log.info("request.started"); response=await call_next(request); log.info("request.completed",status_code=response.status_code)
    response.headers["X-Request-ID"]=rid; return response
@app.exception_handler(DeviceAlreadyExistsError)
async def duplicate(request:Request,e): return JSONResponse(status_code=409, content={"detail":f"Device {e.args[0]} already exists"})
@app.exception_handler(DeviceNotFoundError)
async def missing(request:Request,e): return JSONResponse(status_code=404, content={"detail":f"Device {e.args[0]} not found"})
