from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from .models import Booking, Workshop


def get_booked_seats(workshop):
    return sum(booking.seats for booking in workshop.bookings.all())


@transaction.atomic
def create_booking(user, workshop, seats):
    workshop = Workshop.objects.select_for_update().get(pk=workshop.pk)

    if workshop.starts_at <= timezone.now():
        raise ValidationError("Нельзя записаться на прошедший мастер-класс.")
    if Booking.objects.filter(user=user, workshop=workshop).exists():
        raise ValidationError("Вы уже забронировали этот мастер-класс.")
    if get_booked_seats(workshop) + seats > workshop.capacity:
        raise ValidationError("Недостаточно свободных мест.")

    return Booking.objects.create(user=user, workshop=workshop, seats=seats)
