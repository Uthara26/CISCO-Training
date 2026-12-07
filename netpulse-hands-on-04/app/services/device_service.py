from datetime import datetime, timezone
import structlog
from app.repositories.contracts import DeviceRepository
log=structlog.get_logger()
class DeviceAlreadyExistsError(Exception): pass
class DeviceNotFoundError(Exception): pass
class DeviceService:
    def __init__(self, repository, session=None): self.repository=repository; self.session=session
    def register(self,d):
        if self.repository.get_device(d["device_id"]): raise DeviceAlreadyExistsError(d["device_id"])
        try:
            result=self.repository.add_device(d)
            if self.session: self.session.commit()
            return result
        except Exception:
            if self.session: self.session.rollback()
            raise
    def list(self): return self.repository.list_devices()
    def get(self,i):
        x=self.repository.get_device(i)
        if x is None: raise DeviceNotFoundError(i)
        return x
    def update_status(self,i,status):
        device=self.get(i); previous=device["status"]
        try:
            updated=self.repository.update_status(i,status)
            if previous=="online" and status=="offline":
                log.info("device_status_changed",device_id=i,from_status=previous,to_status=status)
                self.repository.save_alert({"device_id":i,"message":f"Device {i} changed from online to offline","timestamp":datetime.now(timezone.utc)})
                log.info("offline_alert_created",device_id=i)
            if self.session: self.session.commit()
            return updated
        except Exception:
            if self.session: self.session.rollback()
            raise
    def get_device_summary(self):
        devices=self.list(); online=sum(x["status"]=="online" for x in devices)
        return {"total_devices":len(devices),"online_count":online,"offline_count":len(devices)-online,"device_types":sorted({x["device_type"] for x in devices})}
