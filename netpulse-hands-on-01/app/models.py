from datetime import datetime
from ipaddress import IPv4Address, AddressValueError
from typing import Literal

from pydantic import BaseModel, Field, field_validator


class DeviceCreate(BaseModel):
    device_id: str = Field(min_length=1)
    name: str = Field(min_length=1)
    device_type: Literal["router", "switch", "server"]
    ip_address: str
    status: Literal["online", "offline"] = "online"

    model_config = {
        "json_schema_extra": {
            "examples": [{
                "device_id": "RTR-101",
                "name": "Branch Router",
                "device_type": "router",
                "ip_address": "192.168.10.1",
                "status": "online",
            }]
        }
    }

    @field_validator("ip_address")
    @classmethod
    def validate_ipv4(cls, value: str) -> str:
        try:
            address = IPv4Address(value)
        except AddressValueError as exc:
            raise ValueError("ip_address must be a valid IPv4 address") from exc
        return str(address)


class DeviceResponse(BaseModel):
    device_id: str
    name: str
    device_type: Literal["router", "switch", "server"]
    ip_address: str
    status: Literal["online", "offline"]


class StatusUpdate(BaseModel):
    status: Literal["online", "offline"]

    model_config = {
        "json_schema_extra": {
            "examples": [{"status": "offline"}]
        }
    }


class AlertResponse(BaseModel):
    device_id: str
    message: str
    timestamp: datetime
