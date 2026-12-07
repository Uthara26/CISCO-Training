# NetPulse Hands-on 08 (Django)

A standalone Django MTV device inventory project. It does not depend on any earlier NetPulse project or database.

## Linux setup

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python manage.py makemigrations devices
python manage.py migrate
python manage.py seed_devices
python manage.py runserver
```

Open `/` for the dashboard, `/devices/` for inventory, and `/admin/` for Django admin. Create an admin account separately with `python manage.py createsuperuser`; this project does not create one automatically.

## MTV structure

- **Model:** `devices/models.py` defines `Device` and its choices.
- **Template:** `templates/` contains the shared layout, dashboard, and inventory pages.
- **View:** `devices/views.py` supplies dashboard counts and server-side inventory search/filtering.
- **URL:** `netpulse_django/urls.py` routes `/`, `/devices/`, and `/admin/`.
