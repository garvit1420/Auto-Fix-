from django.db import models


class Roles(models.TextChoices):
    CUSTOMER = "CUSTOMER", "Customer"
    MECHANIC = "MECHANIC", "Mechanic"
    ADMIN = "ADMIN", "Admin"
