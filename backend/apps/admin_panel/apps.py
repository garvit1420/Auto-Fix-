from django.apps import AppConfig
from django.contrib import admin


class AdminPanelConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.admin_panel"
    label = "admin_panel"

    def ready(self):
        admin.site.site_header = "Auto Fix Administration"
        admin.site.site_title = "Auto Fix Admin"
        admin.site.index_title = "Platform Management"
