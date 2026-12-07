from datetime import datetime
from ipaddress import IPv4Address, AddressValueError
from typing import Literal
from pydantic import BaseModel, Field, field_validator


class DeviceCreate(BaseModel):
    device_id: str = Field(min_length=1)
    name: str = Field(min_length=1)
    device_type: Literal['router', 'switch', 'server']
    ip_address: str
    status: Literal['online', 'offline'] = 'online'

    @field_validator('ip_address')
    @classmethod
    def validate_ip(cls, value: str) -> str:
        try:
            return str(IPv4Address(value))
        except AddressValueError as exc:
            raise ValueError('ip_address must be a valid IPv4 address') from exc


class DeviceResponse(DeviceCreate):
    model_config = {'from_attributes': True}


class StatusUpdate(BaseModel):
    status: Literal['online', 'offline']


class AlertResponse(BaseModel):
    device_id: str
    message: str
    timestamp: datetime
    model_config = {'from_attributes': True}
