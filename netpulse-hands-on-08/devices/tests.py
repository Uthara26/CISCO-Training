from io import StringIO
from django.core.management import call_command
from django.test import TestCase
from django.urls import reverse
from .models import Device
class DeviceTests(TestCase):
    def setUp(self):
        self.device = Device.objects.create(device_id="T-001", device_name="Test Router", device_type="Router", ip_address="192.168.1.1", location="Chennai")
    def test_model_defaults_and_unique(self):
        self.assertEqual(self.device.status, "Online")
        self.assertEqual(str(self.device), "T-001 - Test Router")
    def test_admin_registration(self):
        from django.contrib import admin
        self.assertIn(Device, admin.site._registry)
        self.assertIn("device_name", admin.site._registry[Device].search_fields)
    def test_dashboard_and_inventory(self):
        self.assertContains(self.client.get(reverse("dashboard")), "Network Dashboard")
        self.assertContains(self.client.get(reverse("device_list")), "Test Router")
    def test_filters_and_search(self):
        Device.objects.create(device_id="T-002", device_name="Offline Switch", device_type="Switch", ip_address="192.168.1.2", status="Offline", location="Mumbai")
        response = self.client.get(reverse("device_list"), {"q":"Offline", "status":"Offline"})
        self.assertContains(response, "T-002")
        self.assertNotContains(response, "T-001")
    def test_seed_is_idempotent_and_distribution(self):
        Device.objects.all().delete()
        out=StringIO(); call_command("seed_devices", stdout=out); call_command("seed_devices", stdout=out)
        self.assertEqual(Device.objects.count(), 15)
        self.assertEqual(Device.objects.filter(device_type="Router").count(), 5)
        self.assertEqual(Device.objects.filter(device_type="Switch").count(), 5)
        self.assertEqual(Device.objects.filter(device_type="Server").count(), 5)
        self.assertEqual(Device.objects.filter(status="Online").count(), 11)
        self.assertEqual(Device.objects.filter(status="Offline").count(), 4)
        self.assertEqual(Device.objects.values("location").distinct().count(), 5)
