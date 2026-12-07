from datetime import datetime
from sqlalchemy import String, Integer, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.database import Base


class Device(Base):
    __tablename__ = 'devices'
    device_id: Mapped[str] = mapped_column(String(100), primary_key=True)
    name: Mapped[str] = mapped_column(String(200), unique=True)
    device_type: Mapped[str] = mapped_column(String(30))
    ip_address: Mapped[str] = mapped_column('ip', String(45), unique=True)
    status: Mapped[str] = mapped_column(String(20), default='online')
    alerts: Mapped[list['Alert']] = relationship(back_populates='device')


class Alert(Base):
    __tablename__ = 'alerts'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    device_id: Mapped[str] = mapped_column(ForeignKey('devices.device_id'))
    message: Mapped[str] = mapped_column(String(500))
    timestamp: Mapped[datetime] = mapped_column(DateTime, server_default=func.current_timestamp())
    device: Mapped[Device] = relationship(back_populates='alerts')
