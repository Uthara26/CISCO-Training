from fastapi import FastAPI
from fastapi.responses import JSONResponse

from app.routes.devices import router
from app.services.device_service import DeviceAlreadyExistsError, DeviceNotFoundError

app = FastAPI(title="NetPulse Hands-on 2", version="2.0.0")
app.include_router(router)


@app.exception_handler(DeviceAlreadyExistsError)
async def already_exists_handler(request, exc: DeviceAlreadyExistsError):
    device_id = exc.args[0]
    return JSONResponse(status_code=409, content={"detail": f"Device {device_id} already exists"})


@app.exception_handler(DeviceNotFoundError)
async def not_found_handler(request, exc: DeviceNotFoundError):
    device_id = exc.args[0]
    return JSONResponse(status_code=404, content={"detail": f"Device {device_id} not found"})
