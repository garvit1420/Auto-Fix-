from django.apps import AppConfig


class MechanicsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.mechanics"
    label = "mechanics"

    def ready(self):
        import apps.mechanics.signals  # noqa: F401
