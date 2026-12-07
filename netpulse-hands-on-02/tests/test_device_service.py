import asyncio

import pytest

from app.repositories.device_repository import InMemoryDeviceRepository
from app.services.device_service import DeviceAlreadyExistsError, DeviceNotFoundError, DeviceService
from app.services.probe import simulate_device_probe


def device(device_id="RTR-101", name="Router", device_type="router", status="online"):
    return {"device_id": device_id, "name": name, "device_type": device_type,
            "ip_address": "192.168.10.1", "status": status}


def test_empty_summary():
    service = DeviceService(InMemoryDeviceRepository())
    assert service.get_device_summary() == {
        "total_devices": 0, "online_count": 0, "offline_count": 0, "device_types": []
    }


def test_populated_summary_and_sorted_unique_types():
    repository = InMemoryDeviceRepository()
    service = DeviceService(repository)
    service.register(device("RTR-1", device_type="router"))
    service.register(device("SW-1", name="Switch", device_type="switch", status="offline"))
    assert service.get_device_summary() == {
        "total_devices": 2, "online_count": 1, "offline_count": 1,
        "device_types": ["router", "switch"]
    }


def test_duplicate_and_missing_exceptions():
    service = DeviceService(InMemoryDeviceRepository())
    service.register(device())
    with pytest.raises(DeviceAlreadyExistsError):
        service.register(device())
    with pytest.raises(DeviceNotFoundError):
        service.get("UNKNOWN")


def test_simulated_probe():
    result = asyncio.run(simulate_device_probe("RTR-101"))
    assert result == {"device_id": "RTR-101", "reachable": True, "simulated": True}
