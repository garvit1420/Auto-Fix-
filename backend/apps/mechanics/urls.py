from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.mechanics.views import (
    LocationUpdateView,
    MechanicDocumentViewSet,
    MechanicEarningsView,
    MechanicProfileView,
    MechanicPublicDetailView,
    MechanicReviewsView,
    NearbyMechanicsView,
    WorkingHoursViewSet,
)

router = DefaultRouter()
router.register("documents", MechanicDocumentViewSet, basename="mechanic-document")
router.register("working-hours", WorkingHoursViewSet, basename="working-hours")

urlpatterns = [
    path("profile/", MechanicProfileView.as_view(), name="mechanic-profile"),
    path("location/", LocationUpdateView.as_view(), name="mechanic-location"),
    path("nearby/", NearbyMechanicsView.as_view(), name="mechanics-nearby"),
    path("earnings/", MechanicEarningsView.as_view(), name="mechanic-earnings"),
    path("<int:pk>/reviews/", MechanicReviewsView.as_view(), name="mechanic-reviews"),
    path("<int:pk>/", MechanicPublicDetailView.as_view(), name="mechanic-public-detail"),
    path("", include(router.urls)),
]
