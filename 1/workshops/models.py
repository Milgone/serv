from django.conf import settings
from django.db import models


class Workshop(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField()
    starts_at = models.DateTimeField()
    duration_minutes = models.PositiveIntegerField(default=120)
    capacity = models.PositiveIntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_workshops",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("starts_at",)

    def __str__(self):
        return self.title

    @property
    def booked_seats(self):
        from .services import get_booked_seats

        return get_booked_seats(self)

    @property
    def available_seats(self):
        return max(self.capacity - self.booked_seats, 0)


class Booking(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="bookings",
    )
    workshop = models.ForeignKey(
        Workshop,
        on_delete=models.CASCADE,
        related_name="bookings",
    )
    seats = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)
        constraints = [
            models.UniqueConstraint(
                fields=("user", "workshop"),
                name="unique_user_workshop_booking",
            )
        ]

    def __str__(self):
        return f"{self.user} -> {self.workshop}"
