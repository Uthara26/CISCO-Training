from app.db.database import Base,engine,SessionLocal
from app.db.models import Device,Alert
from sqlalchemy import select
Base.metadata.create_all(engine);s=SessionLocal()
for d in s.scalars(select(Device).limit(5)):
 for msg in ('High latency','Packet loss'):
  if not s.scalar(select(Alert.id).where(Alert.device_id==d.device_id,Alert.message==msg)):s.add(Alert(device_id=d.device_id,message=msg))
s.commit();s.close();print('Demo alerts seeded idempotently.')
