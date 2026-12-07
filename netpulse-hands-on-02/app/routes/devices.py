from fastapi import APIRouter, status

from app.models import AlertResponse, DeviceCreate, DeviceResponse, DeviceSummary, StatusUpdate
from app.repositories.device_repository import InMemoryDeviceRepository
from app.services.device_service import DeviceService
from app.services.probe import simulate_device_probe

router = APIRouter()
repository = InMemoryDeviceRepository()
service = DeviceService(repository)


@router.post("/devices", response_model=DeviceResponse, status_code=status.HTTP_201_CREATED)
def register_device(payload: DeviceCreate) -> DeviceResponse:
    return DeviceResponse(**service.register(payload.model_dump()))


@router.get("/devices/summary", response_model=DeviceSummary)
def device_summary() -> DeviceSummary:
    return DeviceSummary(**service.get_device_summary())


@router.get("/devices", response_model=list[DeviceResponse])
def list_devices() -> list[DeviceResponse]:
    return [DeviceResponse(**device) for device in service.list()]


@router.get("/devices/{device_id}/probe")
async def probe_device(device_id: str) -> dict:
    service.get(device_id)
    return await simulate_device_probe(device_id)


@router.get("/devices/{device_id}", response_model=DeviceResponse)
def get_device(device_id: str) -> DeviceResponse:
    return DeviceResponse(**service.get(device_id))


@router.patch("/devices/{device_id}/status", response_model=DeviceResponse)
def update_device_status(device_id: str, payload: StatusUpdate) -> DeviceResponse:
    return DeviceResponse(**service.update_status(device_id, payload.status))


@router.get("/alerts", response_model=list[AlertResponse])
def list_alerts() -> list[AlertResponse]:
    return [AlertResponse(**alert) for alert in repository.list_alerts()]


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
