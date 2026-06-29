from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Application user with a simple role for API authorization."""

    class Role(models.TextChoices):
        ADMIN = "admin", "Administrator"
        USER = "user", "User"

    role = models.CharField(max_length=20, choices=Role.choices, default=Role.USER)

    @property
    def is_project_admin(self):
        return self.role == self.Role.ADMIN or self.is_staff or self.is_superuser
