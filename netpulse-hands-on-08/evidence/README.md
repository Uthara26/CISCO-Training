# Hands-on 08 evidence

- `dashboard.png`: Django dashboard with 15 devices, 11 online, 4 offline, and 5 locations.
- `inventory-search-chennai.png` and `inventory-offline-switches.png`: server-side search and combined status/type filter results.
- `seed-runs.png`, `seed-run-1.txt`, and `seed-run-2.txt`: repeatable seed output; no duplicates on rerun.
- `test-results.png`/`tests.txt`: 5 passing Django tests; `system-check.txt`: clean Django check.
- `admin-login.png`: Admin route is live and currently at its login screen.

The Admin CRUD list screenshot remains pending: Django's lab requires a superuser created interactively, and no superuser credentials were supplied. After creating one with `python manage.py createsuperuser`, sign in at `/admin/` and capture the Devices list/Add/Change controls. No credentials are stored in this repository.
