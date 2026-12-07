from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.db.database import get_session
from app.models import *
from app.repositories.device_repository import SqlAlchemyDeviceRepository
from app.services.device_service import DeviceService
from app.services.probe import simulate_device_probe
router=APIRouter()
def service(session: Session=Depends(get_session)): return DeviceService(SqlAlchemyDeviceRepository(session),session)
@router.post("/devices",response_model=DeviceResponse,status_code=201)
def register(p:DeviceCreate,s=Depends(service)): return s.register(p.model_dump())
@router.get("/devices/summary",response_model=DeviceSummary)
def summary(s=Depends(service)): return s.get_device_summary()
@router.get("/devices",response_model=list[DeviceResponse])
def devices(s=Depends(service)): return s.list()
@router.get("/devices/{device_id}/probe")
async def probe(device_id,s=Depends(service)): s.get(device_id); return await simulate_device_probe(device_id)
@router.get("/devices/{device_id}",response_model=DeviceResponse)
def get(device_id,s=Depends(service)): return s.get(device_id)
@router.patch("/devices/{device_id}/status",response_model=DeviceResponse)
def update(device_id,p:StatusUpdate,s=Depends(service)): return s.update_status(device_id,p.status)
@router.get("/alerts",response_model=list[AlertResponse])
def alerts(s=Depends(service)): return s.repository.list_alerts()
@router.get("/health")
def health(): return {"status":"ok"}
