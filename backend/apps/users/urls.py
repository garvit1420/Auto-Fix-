from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.users.views import CustomerProfileView, VehicleViewSet

router = DefaultRouter()
router.register("vehicles", VehicleViewSet, basename="vehicle")

urlpatterns = [
    path("profile/", CustomerProfileView.as_view(), name="customer-profile"),
    path("", include(router.urls)),
]
