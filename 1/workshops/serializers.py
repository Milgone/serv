from django.utils import timezone
from rest_framework import serializers

from .models import Booking, Workshop
from .services import create_booking


class WorkshopSerializer(serializers.ModelSerializer):
    booked_seats = serializers.IntegerField(read_only=True)
    available_seats = serializers.IntegerField(read_only=True)

    class Meta:
        model = Workshop
        fields = (
            "id",
            "title",
            "description",
            "starts_at",
            "duration_minutes",
            "capacity",
            "price",
            "booked_seats",
            "available_seats",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "booked_seats", "available_seats", "created_at", "updated_at")

    def validate_starts_at(self, value):
        if value <= timezone.now():
            raise serializers.ValidationError("Мастер-класс должен начинаться в будущем.")
        return value


class BookingSerializer(serializers.ModelSerializer):
    workshop_detail = WorkshopSerializer(source="workshop", read_only=True)

    class Meta:
        model = Booking
        fields = ("id", "workshop", "workshop_detail", "seats", "created_at")
        read_only_fields = ("id", "workshop_detail", "created_at")

    def validate_seats(self, value):
        if value < 1:
            raise serializers.ValidationError("Количество мест должно быть больше нуля.")
        return value

    def validate(self, attrs):
        workshop = attrs["workshop"]

        if workshop.starts_at <= timezone.now():
            raise serializers.ValidationError("Нельзя записаться на прошедший мастер-класс.")
        if Booking.objects.filter(user=self.context["request"].user, workshop=workshop).exists():
            raise serializers.ValidationError("Вы уже забронировали этот мастер-класс.")
        if workshop.available_seats < attrs.get("seats", 1):
            raise serializers.ValidationError("Недостаточно свободных мест.")

        return attrs

    def create(self, validated_data):
        return create_booking(user=self.context["request"].user, **validated_data)
