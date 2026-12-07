from django.core.management.base import BaseCommand
from devices.models import Device
class Command(BaseCommand):
    help = "Seed the database with 15 sample devices."
    def handle(self, *args, **options):
        types = ["Router"] * 5 + ["Switch"] * 5 + ["Server"] * 5
        locations = ["Chennai", "Bengaluru", "Hyderabad", "Coimbatore", "Mumbai"]
        created = 0
        for i, device_type in enumerate(types, 1):
            obj, was_created = Device.objects.get_or_create(device_id=f"NP08-{i:03d}", defaults={"device_name": f"{device_type} {i:02d}", "device_type": device_type, "ip_address": f"10.8.0.{i}", "status": "Offline" if i in (4, 8, 12, 15) else "Online", "location": locations[(i-1) % len(locations)]})
            created += was_created
        self.stdout.write(self.style.SUCCESS(f"Seed complete: {created} created, {Device.objects.count()} total devices."))
