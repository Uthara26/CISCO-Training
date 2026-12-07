from app.db.database import Base, SessionLocal, engine
from app.db.models import Device

Base.metadata.create_all(engine)
session = SessionLocal()
items = [
	("Core Router", "router"),
	("Edge Router", "router"),
	("Branch Router", "router"),
	("Access Switch", "switch"),
	("Data Switch", "switch"),
	("Lab Switch", "switch"),
] + [(name, "server") for name in ("Web", "API", "DB", "Backup", "Mail", "DNS", "Metrics", "Build", "File")]

created = 0
for index, (name, device_type) in enumerate(items, 1):
	ip_address = f"192.0.2.{index}"
	exists = session.query(Device).filter(
		(Device.name == name) | (Device.ip_address == ip_address)
	).first()
	if exists is None:
		session.add(Device(
			device_id=f"DEV-{index:02}",
			name=name,
			device_type=device_type,
			ip_address=ip_address,
			status="offline" if index in (3, 6, 10, 13) else "online",
		))
		created += 1

session.commit()
total = session.query(Device).count()
session.close()
print(f"Seed complete: {created} created, {total} total devices.")
