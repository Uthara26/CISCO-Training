from fastapi import APIRouter,Depends
from sqlalchemy import select,func
from sqlalchemy.orm import Session
from app.db.database import get_session
from app.db.models import Device,Alert
router=APIRouter()
@router.get('/analytics/devices')
def analytics(s:Session=Depends(get_session)):
 pairs=lambda q:{k:v for k,v in s.execute(q).all()}
 total=s.scalar(select(func.count()).select_from(Device)) or 0
 bydev=[{'device_id':k,'count':v} for k,v in s.execute(select(Alert.device_id,func.count()).group_by(Alert.device_id).order_by(func.count().desc()))]
 repeated=[x for x in bydev if x['count']>1]
 latest=[{'device_id':a.device_id,'message':a.message,'timestamp':a.timestamp} for a in s.scalars(select(Alert).order_by(Alert.timestamp.desc(),Alert.id.desc()).limit(10))]
 type_status = {}
 for device_type, status, count in s.execute(select(Device.device_type, Device.status, func.count()).group_by(Device.device_type, Device.status)):
  type_status.setdefault(device_type, {})[status] = count
 return {'total_devices':total,'counts_by_type':pairs(select(Device.device_type,func.count()).group_by(Device.device_type)),'counts_by_status':pairs(select(Device.status,func.count()).group_by(Device.status)),'counts_by_type_and_status':type_status,'total_alerts':s.scalar(select(func.count()).select_from(Alert)) or 0,'alert_counts_by_device':bydev,'repeated_alerts':repeated,'latest_alerts':latest}
