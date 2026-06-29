from rest_framework.permissions import SAFE_METHODS, BasePermission


class IsAdminOrReadOnly(BasePermission):
    """Allow everyone to read workshops, but only admins can modify them."""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.is_project_admin)


class IsBookingOwner(BasePermission):
    """Allow users to access only their own bookings."""

    def has_object_permission(self, request, view, obj):
        return obj.user_id == request.user.id
