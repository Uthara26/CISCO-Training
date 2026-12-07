from contextlib import asynccontextmanager
from uuid import uuid4
import re
import time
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
    supplied=request.headers.get("X-Request-ID","")
    rid=supplied if re.fullmatch(r"[A-Za-z0-9_-]{1,64}",supplied) else uuid4().hex
    request.state.request_id=rid
    started=time.perf_counter()
    with structlog.contextvars.bound_contextvars(request_id=rid,method=request.method,path=request.url.path):
        log.info("request.started")
        try:
            response=await call_next(request)
        except Exception as exc:
            log.exception("request.failed",error_type=type(exc).__name__)
            raise
        route=getattr(request.scope.get("route"),"path",request.url.path)
        log.info("request.completed",path=route,status_code=response.status_code,duration_ms=round((time.perf_counter()-started)*1000,2))
    response.headers["X-Request-ID"]=rid
    return response
@app.exception_handler(DeviceAlreadyExistsError)
async def duplicate(request:Request,e):
    log.warning("device_request_rejected",error_type="DeviceAlreadyExistsError",device_id=e.args[0])
    return JSONResponse(status_code=409, content={"detail":f"Device {e.args[0]} already exists"})
@app.exception_handler(DeviceNotFoundError)
async def missing(request:Request,e):
    log.warning("device_request_rejected",error_type="DeviceNotFoundError",device_id=e.args[0])
    return JSONResponse(status_code=404, content={"detail":f"Device {e.args[0]} not found"})
