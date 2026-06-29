"""ASGI config for the workshop booking project."""
import os

from django.core.asgi import get_asgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "workshop_booking.settings")

application = get_asgi_application()
