from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, or_
from sqlalchemy.orm import Session

from app.db.database import get_session
from app.db.models import Alert, Device
from app.models import AlertResponse, DeviceCreate, DeviceResponse, StatusUpdate

router = APIRouter()
DEFAULT_PAGE_SIZE = 10


@router.get('/devices', response_model=list[DeviceResponse])
def devices(status: str | None = None, device_type: str | None = None, search: str | None = None,
            limit: int | None = Query(None, ge=1, le=100), offset: int = Query(0, ge=0),
            s: Session = Depends(get_session)):
    q = select(Device)
    if status:
        q = q.where(Device.status == status)
    if device_type:
        q = q.where(Device.device_type == device_type)
    if search:
        q = q.where(or_(Device.name.ilike(f'%{search}%'), Device.device_id.ilike(f'%{search}%'),
                        Device.ip_address.ilike(f'%{search}%')))
    page_size = limit if limit is not None else (DEFAULT_PAGE_SIZE if offset else 100)
    return s.scalars(q.order_by(Device.device_id).offset(offset).limit(page_size)).all()


@router.post('/devices', response_model=DeviceResponse, status_code=201)
def create(p: DeviceCreate, s: Session = Depends(get_session)):
    if s.scalar(select(Device).where(or_(Device.device_id == p.device_id, Device.name == p.name,
                                         Device.ip_address == p.ip_address))):
        raise HTTPException(409, 'Device already exists')
    d = Device(device_id=p.device_id, name=p.name, device_type=p.device_type,
               ip_address=p.ip_address, status=p.status)
    s.add(d)
    s.commit()
    s.refresh(d)
    return d


@router.get('/devices/summary')
def summary(s: Session = Depends(get_session)):
    rows = s.scalars(select(Device)).all()
    types = sorted({row.device_type for row in rows})
    online = sum(row.status == 'online' for row in rows)
    return {'total_devices': len(rows), 'online_count': online,
            'offline_count': len(rows) - online, 'device_types': types}


@router.get('/devices/{device_id}', response_model=DeviceResponse)
def get_device(device_id: str, s: Session = Depends(get_session)):
    d = s.get(Device, device_id)
    if d is None:
        raise HTTPException(404, f'Device {device_id} not found')
    return d


@router.patch('/devices/{device_id}/status', response_model=DeviceResponse)
def update_status(device_id: str, payload: StatusUpdate, s: Session = Depends(get_session)):
    d = s.get(Device, device_id)
    if d is None:
        raise HTTPException(404, f'Device {device_id} not found')
    previous = d.status
    d.status = payload.status
    if previous == 'online' and payload.status == 'offline':
        s.add(Alert(device_id=device_id, message=f'Device {device_id} changed from online to offline',
                    timestamp=datetime.now(timezone.utc)))
    s.commit()
    s.refresh(d)
    return d


@router.get('/devices/{device_id}/probe')
def probe(device_id: str, s: Session = Depends(get_session)):
    if s.get(Device, device_id) is None:
        raise HTTPException(404, f'Device {device_id} not found')
    return {'device_id': device_id, 'reachable': True, 'simulated': True}


@router.get('/alerts', response_model=list[AlertResponse])
def alerts(s: Session = Depends(get_session)):
    return s.scalars(select(Alert).order_by(Alert.timestamp.desc(), Alert.id.desc())).all()


@router.get('/health')
def health():
    return {'status': 'ok'}
