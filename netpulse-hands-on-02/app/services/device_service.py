from datetime import datetime, timezone

from app.repositories.contracts import DeviceRepository


class DeviceAlreadyExistsError(Exception):
    pass


class DeviceNotFoundError(Exception):
    pass


class DeviceService:
    def __init__(self, repository: DeviceRepository) -> None:
        self.repository = repository

    def register(self, device: dict) -> dict:
        if self.repository.get_device(device["device_id"]) is not None:
            raise DeviceAlreadyExistsError(device["device_id"])
        return self.repository.add_device(device)

    def list(self) -> list[dict]:
        return self.repository.list_devices()

    def get(self, device_id: str) -> dict:
        device = self.repository.get_device(device_id)
        if device is None:
            raise DeviceNotFoundError(device_id)
        return device

    def update_status(self, device_id: str, status: str) -> dict:
        device = self.repository.get_device(device_id)
        if device is None:
            raise DeviceNotFoundError(device_id)
        previous_status = device["status"]
        updated = self.repository.update_status(device_id, status)
        if previous_status == "online" and status == "offline":
            self.repository.save_alert({
                "device_id": device_id,
                "message": f"Device {device_id} changed from online to offline",
                "timestamp": datetime.now(timezone.utc),
            })
        return updated

    def get_device_summary(self) -> dict:
        devices = self.repository.list_devices()
        types = sorted({device["device_type"] for device in devices})
        online = sum(device["status"] == "online" for device in devices)
        return {
            "total_devices": len(devices),
            "online_count": online,
            "offline_count": len(devices) - online,
            "device_types": types,
        }
