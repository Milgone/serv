from rest_framework import mixins, viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Booking, Workshop
from .permissions import IsAdminOrReadOnly, IsBookingOwner
from .serializers import BookingSerializer, WorkshopSerializer


class WorkshopViewSet(viewsets.ModelViewSet):
    serializer_class = WorkshopSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        return Workshop.objects.prefetch_related("bookings").select_related("created_by")

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class BookingViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated, IsBookingOwner]

    def get_queryset(self):
        return (
            Booking.objects.filter(user=self.request.user)
            .select_related("user", "workshop")
            .prefetch_related("workshop__bookings")
        )
