from django.contrib import admin

from .models import Booking, Workshop


@admin.register(Workshop)
class WorkshopAdmin(admin.ModelAdmin):
    list_display = ("title", "starts_at", "capacity", "price", "created_by")
    search_fields = ("title", "description")
    list_filter = ("starts_at",)


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("user", "workshop", "seats", "created_at")
    list_select_related = ("user", "workshop")
    search_fields = ("user__username", "workshop__title")
