from django.shortcuts import render
from .models import Device

def dashboard(request):
    devices = Device.objects.all()
    return render(request, "dashboard.html", {"device_count": devices.count(), "online_count": devices.filter(status=Device.ONLINE).count(), "offline_count": devices.filter(status=Device.OFFLINE).count()})

def device_list(request):
    devices = Device.objects.all()
    query = request.GET.get("q", "").strip()
    device_type = request.GET.get("device_type", "").strip()
    status = request.GET.get("status", "").strip()
    if query: devices = devices.filter(device_id__icontains=query) | devices.filter(device_name__icontains=query) | devices.filter(ip_address__icontains=query) | devices.filter(location__icontains=query)
    if device_type: devices = devices.filter(device_type=device_type)
    if status: devices = devices.filter(status=status)
    return render(request, "device_list.html", {"devices": devices.distinct(), "query": query, "selected_type": device_type, "selected_status": status, "type_choices": Device.TYPE_CHOICES, "status_choices": Device.STATUS_CHOICES})
