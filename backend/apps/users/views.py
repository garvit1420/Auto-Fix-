from rest_framework import viewsets
from rest_framework.generics import RetrieveUpdateAPIView
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from apps.users.models import Vehicle
from apps.users.serializers import CustomerProfileSerializer, VehicleSerializer
from apps.utils.permissions import IsCustomer


class CustomerProfileView(RetrieveUpdateAPIView):
    serializer_class = CustomerProfileSerializer
    permission_classes = [IsCustomer]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_object(self):
        return self.request.user.customer_profile


class VehicleViewSet(viewsets.ModelViewSet):
    serializer_class = VehicleSerializer
    permission_classes = [IsCustomer]

    def get_queryset(self):
        return Vehicle.objects.filter(customer=self.request.user.customer_profile)
