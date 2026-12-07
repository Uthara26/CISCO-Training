from django.contrib import admin
from django.urls import path
from devices.views import dashboard, device_list
urlpatterns = [path("admin/", admin.site.urls), path("", dashboard, name="dashboard"), path("devices/", device_list, name="device_list")]
