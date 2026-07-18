from django.contrib.auth.models import AbstractUser
from django.db import models

from apps.authentication.constants import Roles
from apps.authentication.managers import UserManager


class User(AbstractUser):
    """Single identity table for all three roles. Role-specific fields live in
    apps.users.CustomerProfile / apps.mechanics.MechanicProfile (1:1)."""

    username = None
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=Roles.choices, default=Roles.CUSTOMER)
    phone_number = models.CharField(max_length=20, blank=True)
    is_email_verified = models.BooleanField(default=False)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    def __str__(self):
        return self.email
