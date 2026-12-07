from app.db.database import Base, SessionLocal, engine
from app.repositories.device_repository import SqlAlchemyDeviceRepository
Base.metadata.create_all(engine)
s=SessionLocal(); r=SqlAlchemyDeviceRepository(s)
try:
    if not r.get_device("DEMO-1"):
        r.add_device({"device_id":"DEMO-1","name":"Demo router","device_type":"router","ip_address":"192.0.2.1","status":"online"}); s.commit()
    print(r.get_device("DEMO-1"))
finally: s.close()
