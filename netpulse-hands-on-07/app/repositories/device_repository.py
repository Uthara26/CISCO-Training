from sqlalchemy import select
from sqlalchemy.orm import Session
from app.db.models import Alert, Device
class SqlAlchemyDeviceRepository:
    def __init__(self, session: Session): self.session=session
    @staticmethod
    def _device(x): return {"device_id":x.device_id,"name":x.name,"device_type":x.device_type,"ip_address":x.ip_address,"status":x.status}
    def add_device(self,d):
        x=Device(**d); self.session.add(x); self.session.flush(); return self._device(x)
    def list_devices(self): return [self._device(x) for x in self.session.scalars(select(Device).order_by(Device.device_id))]
    def get_device(self,i):
        x=self.session.get(Device,i); return self._device(x) if x else None
    def update_status(self,i,status):
        x=self.session.get(Device,i); x.status=status; self.session.flush(); return self._device(x)
    def save_alert(self,a):
        x=Alert(**a); self.session.add(x); self.session.flush(); return {"device_id":x.device_id,"message":x.message,"timestamp":x.timestamp}
    def list_alerts(self):
        return [{"device_id":x.device_id,"message":x.message,"timestamp":x.timestamp} for x in self.session.scalars(select(Alert).order_by(Alert.id))]
