from sqlalchemy import select

from app.db.database import Base, SessionLocal, engine
from app.db.models import Alert, Device

Base.metadata.create_all(engine)
session = SessionLocal()
try:
  device = session.scalar(select(Device).where(Device.device_id == "DEV-03"))
  if device is None:
    raise SystemExit("Seed devices first; expected device DEV-03 was not found.")

  messages = (
    "DEMO: High latency detected",
    "DEMO: Packet loss detected",
    "DEMO: Link utilization warning",
    "DEMO: Interface error threshold exceeded",
  )
  created = 0
  for message in messages:
    exists = session.scalar(
      select(Alert.id).where(
        Alert.device_id == device.device_id,
        Alert.message == message,
      )
    )
    if exists is None:
      session.add(Alert(device_id=device.device_id, message=message))
      created += 1
  session.commit()
  print(f"Created {created} demo alerts; total demo alerts for {device.device_id}: {len(messages)}.")
finally:
  session.close()
