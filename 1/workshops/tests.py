from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from .models import Booking, Workshop


class WorkshopBookingApiTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            username="admin",
            password="StrongPass123",
            role=User.Role.ADMIN,
        )
        self.user = User.objects.create_user(username="user", password="StrongPass123")
        self.workshop = Workshop.objects.create(
            title="Django REST",
            description="Практический мастер-класс",
            starts_at=timezone.now() + timezone.timedelta(days=3),
            capacity=2,
            price=1000,
            created_by=self.admin,
        )

    def test_public_can_view_workshops(self):
        response = self.client.get(reverse("workshop-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data[0]["title"], self.workshop.title)

    def test_regular_user_cannot_create_workshop(self):
        self.client.force_authenticate(self.user)
        response = self.client.post(
            reverse("workshop-list"),
            {
                "title": "Python",
                "description": "Basics",
                "starts_at": timezone.now() + timezone.timedelta(days=5),
                "capacity": 10,
                "price": "0.00",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_create_workshop(self):
        self.client.force_authenticate(self.admin)
        response = self.client.post(
            reverse("workshop-list"),
            {
                "title": "Async Django",
                "description": "Advanced",
                "starts_at": timezone.now() + timezone.timedelta(days=5),
                "capacity": 10,
                "price": "1500.00",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_user_can_create_and_list_own_booking(self):
        self.client.force_authenticate(self.user)
        response = self.client.post(
            reverse("booking-list"),
            {"workshop": self.workshop.id, "seats": 1},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        response = self.client.get(reverse("booking-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["workshop_detail"]["title"], self.workshop.title)

    def test_duplicate_booking_is_rejected(self):
        Booking.objects.create(user=self.user, workshop=self.workshop, seats=1)
        self.client.force_authenticate(self.user)
        response = self.client.post(
            reverse("booking-list"),
            {"workshop": self.workshop.id, "seats": 1},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_capacity_is_checked(self):
        other_user = User.objects.create_user(username="other", password="StrongPass123")
        Booking.objects.create(user=other_user, workshop=self.workshop, seats=2)
        self.client.force_authenticate(self.user)
        response = self.client.post(
            reverse("booking-list"),
            {"workshop": self.workshop.id, "seats": 1},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
