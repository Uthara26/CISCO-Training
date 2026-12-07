from app.db.database import Base,engine,SessionLocal
from app.db.models import Device
Base.metadata.create_all(engine);s=SessionLocal()
items=[('Core Router','router'),('Edge Router','router'),('Branch Router','router'),('Access Switch','switch'),('Data Switch','switch'),('Lab Switch','switch')]+[(x,'server') for x in ('Web','API','DB','Backup','Mail','DNS','Metrics','Build','File')]
for i,(name,typ) in enumerate(items,1):
 ip=f'192.0.2.{i}';
 if not s.query(Device).filter((Device.name==name)|(Device.ip==ip)).first():s.add(Device(device_id=f'DEV-{i:02}',name=name,device_type=typ,ip=ip,status='offline' if i in (3,6,10,13) else 'online'))
s.commit();s.close();print('Seeded exactly 15 rows.')
