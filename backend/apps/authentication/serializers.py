from django.contrib.auth import password_validation
from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from apps.authentication.constants import Roles
from apps.authentication.models import User
from apps.mechanics.models import MechanicProfile
from apps.users.models import CustomerProfile


class UserSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "email", "first_name", "last_name", "phone_number", "role", "is_email_verified")
        read_only_fields = fields


class CustomerRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[password_validation.validate_password])

    class Meta:
        model = User
        fields = ("email", "password", "first_name", "last_name", "phone_number")

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User.objects.create_user(password=password, role=Roles.CUSTOMER, **validated_data)
        CustomerProfile.objects.create(user=user)
        return user


class MechanicRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[password_validation.validate_password])
    garage_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    garage_address = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = (
            "email",
            "password",
            "first_name",
            "last_name",
            "phone_number",
            "garage_name",
            "garage_address",
        )

    def create(self, validated_data):
        password = validated_data.pop("password")
        garage_name = validated_data.pop("garage_name", "")
        garage_address = validated_data.pop("garage_address", "")
        user = User.objects.create_user(password=password, role=Roles.MECHANIC, **validated_data)
        MechanicProfile.objects.create(user=user, garage_name=garage_name, garage_address=garage_address)
        return user


class RoleTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Adds the user's role/profile summary to the login response payload."""

    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserSummarySerializer(self.user).data
        return data


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(validators=[password_validation.validate_password])

    def validate(self, attrs):
        try:
            user_id = force_str(urlsafe_base64_decode(attrs["uid"]))
            user = User.objects.get(pk=user_id)
        except (User.DoesNotExist, ValueError, TypeError, OverflowError):
            raise serializers.ValidationError("Invalid reset link.")

        if not default_token_generator.check_token(user, attrs["token"]):
            raise serializers.ValidationError("Invalid or expired reset link.")

        attrs["user"] = user
        return attrs


def make_reset_link(user, frontend_url):
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    return f"{frontend_url.rstrip('/')}/reset-password/{uid}/{token}"
