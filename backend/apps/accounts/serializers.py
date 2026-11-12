from datetime import date

from django.contrib.auth import authenticate, password_validation
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils.translation import gettext_lazy as _
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from . import verification
from .models import Document, User

MIN_AGE = 16


def check_password_strength(password: str, user: User) -> None:
    try:
        password_validation.validate_password(password, user)
    except DjangoValidationError as exc:
        raise serializers.ValidationError({"password": list(exc.messages)}) from exc


def tokens_for(user: User) -> dict:
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "is_new_user": user.is_new_user,
    }


class TokenResponseSerializer(serializers.Serializer):
    access = serializers.CharField()
    refresh = serializers.CharField()
    is_new_user = serializers.BooleanField()


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    first_name = serializers.CharField(max_length=150, required=False, allow_blank=True)

    def validate_email(self, value):
        value = value.lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(_("An account with this email already exists."))
        return value

    def validate(self, attrs):
        candidate = User(email=attrs["email"], first_name=attrs.get("first_name", ""))
        check_password_strength(attrs["password"], candidate)
        return attrs

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        user = authenticate(
            self.context.get("request"),
            email=attrs["email"].lower(),
            password=attrs["password"],
        )
        if user is None:
            raise serializers.ValidationError(_("Invalid email or password."))
        attrs["user"] = user
        return attrs


class GoogleLoginSerializer(serializers.Serializer):
    id_token = serializers.CharField()


class PasswordResetSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)


RECENT_REVIEWS = 10


def _recent_reviews(user, context) -> list:
    from apps.reviews.models import Review
    from apps.reviews.serializers import ReviewSerializer

    qs = Review.objects.filter(target=user).select_related("author", "target")[:RECENT_REVIEWS]
    return ReviewSerializer(qs, many=True, context=context).data


def _rating(user) -> tuple[float | None, int]:
    from apps.reviews.services import rating_summary

    # Both fields need it; compute once per user per serializer pass.
    cached = getattr(user, "_rating_summary", None)
    if cached is None:
        cached = user._rating_summary = rating_summary(user)
    return cached


class DocumentCacheMixin:
    def _docs(self) -> dict:
        """Per-response cache of users' documents (see verification.latest)."""
        return self.context.setdefault("_documents", {})


def _is_premium(user) -> bool:
    from apps.billing.services import has_premium

    return has_premium(user)


def _age(birth_date: date | None) -> int | None:
    if not birth_date:
        return None
    today = date.today()
    return (
        today.year
        - birth_date.year
        - ((today.month, today.day) < (birth_date.month, birth_date.day))
    )


class UserProfileSerializer(DocumentCacheMixin, serializers.ModelSerializer):
    """IUserProfile. Fields owned by later sprints have fixed placeholder values."""

    avatar_verified = serializers.SerializerMethodField()
    about_verified = serializers.SerializerMethodField()
    passport_verified = serializers.SerializerMethodField()
    driver_license_status = serializers.SerializerMethodField()
    driver_license_reject_reason = serializers.SerializerMethodField()
    passport_status = serializers.SerializerMethodField()
    passport_reject_reason = serializers.SerializerMethodField()
    is_premium = serializers.SerializerMethodField()
    driver_license_front = serializers.SerializerMethodField()
    driver_license_back = serializers.SerializerMethodField()
    driver_license_selfie = serializers.SerializerMethodField()
    verified = serializers.SerializerMethodField()
    completed_trips_as_driver = serializers.SerializerMethodField()
    completed_trips_as_passenger = serializers.SerializerMethodField()
    received_comments = serializers.SerializerMethodField()
    rating = serializers.SerializerMethodField()
    rating_count = serializers.SerializerMethodField()
    created_at = serializers.DateTimeField(source="date_joined", read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "level",
            "phone",
            "first_name",
            "last_name",
            "birth_date",
            "avatar",
            "avatar_verified",
            "about",
            "about_verified",
            "passport_verified",
            "driver_license_status",
            "driver_license_reject_reason",
            "passport_status",
            "passport_reject_reason",
            "is_premium",
            "driver_license_front",
            "driver_license_back",
            "driver_license_selfie",
            "verified",
            "completed_trips_as_driver",
            "completed_trips_as_passenger",
            "received_comments",
            "rating",
            "rating_count",
            "created_at",
        ]
        read_only_fields = ["id", "email", "level"]

    def validate_birth_date(self, value):
        if value and (_age(value) or 0) < MIN_AGE:
            raise serializers.ValidationError(_("You must be at least 16 years old."))
        return value

    # Avatar and "about" are not reviewed; the keys stay for the frontend.
    def get_avatar_verified(self, obj) -> bool:
        return False

    def get_about_verified(self, obj) -> bool:
        return False

    def get_passport_verified(self, obj) -> bool:
        return verification.is_verified(obj, Document.Kind.PASSPORT, cache=self._docs())

    def get_passport_status(self, obj) -> str:
        return verification.status(obj, Document.Kind.PASSPORT, cache=self._docs())

    def get_passport_reject_reason(self, obj) -> str:
        return verification.reject_reason(obj, Document.Kind.PASSPORT, cache=self._docs())

    def get_driver_license_status(self, obj) -> str:
        return verification.status(obj, Document.Kind.DRIVER_LICENSE, cache=self._docs())

    def get_driver_license_reject_reason(self, obj) -> str:
        return verification.reject_reason(obj, Document.Kind.DRIVER_LICENSE, cache=self._docs())

    # Document photos are private: the API never returns their URLs.
    def get_driver_license_front(self, obj) -> str | None:
        return None

    def get_driver_license_back(self, obj) -> str | None:
        return None

    def get_driver_license_selfie(self, obj) -> str | None:
        return None

    def get_verified(self, obj) -> bool:
        return verification.is_verified(obj, cache=self._docs())

    def get_is_premium(self, obj) -> bool:
        return _is_premium(obj)

    # Sprint 4 (reviews)
    def get_completed_trips_as_driver(self, obj) -> int:
        from apps.trips.serializers import completed_as_driver

        return completed_as_driver(obj)

    def get_completed_trips_as_passenger(self, obj) -> int:
        from apps.trips.serializers import completed_as_passenger

        return completed_as_passenger(obj)

    def get_received_comments(self, obj) -> list:
        return _recent_reviews(obj, self.context)

    def get_rating(self, obj) -> float | None:
        return _rating(obj)[0]

    def get_rating_count(self, obj) -> int:
        return _rating(obj)[1]


class PublicProfileSerializer(DocumentCacheMixin, serializers.ModelSerializer):
    """IShowUser — what other users may see."""

    age = serializers.SerializerMethodField()
    created_at = serializers.DateTimeField(source="date_joined", read_only=True)
    received_comments = serializers.SerializerMethodField()
    rating = serializers.SerializerMethodField()
    rating_count = serializers.SerializerMethodField()
    completed_trips = serializers.SerializerMethodField()
    passport_verified = serializers.SerializerMethodField()
    driver_license_verified = serializers.SerializerMethodField()
    verified = serializers.SerializerMethodField()
    is_premium = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "level",
            "avatar",
            "about",
            "created_at",
            "age",
            "received_comments",
            "rating",
            "rating_count",
            "completed_trips",
            "passport_verified",
            "driver_license_verified",
            "verified",
            "is_premium",
        ]

    def get_age(self, obj) -> int | None:
        return _age(obj.birth_date)

    def get_received_comments(self, obj) -> list:
        return _recent_reviews(obj, self.context)

    def get_rating(self, obj) -> float | None:
        return _rating(obj)[0]

    def get_rating_count(self, obj) -> int:
        return _rating(obj)[1]

    def get_completed_trips(self, obj) -> int:
        from apps.trips.serializers import completed_as_driver

        return completed_as_driver(obj)

    def get_passport_verified(self, obj) -> bool:
        return verification.is_verified(obj, Document.Kind.PASSPORT, cache=self._docs())

    def get_driver_license_verified(self, obj) -> bool:
        return verification.is_verified(obj, Document.Kind.DRIVER_LICENSE, cache=self._docs())

    def get_verified(self, obj) -> bool:
        return verification.is_verified(obj, cache=self._docs())

    def get_is_premium(self, obj) -> bool:
        return _is_premium(obj)


class PassportUploadSerializer(serializers.Serializer):
    photo = serializers.ImageField(help_text="the passport's photo page")
    selfie = serializers.ImageField(help_text="a selfie holding the passport")

    def validate(self, attrs):
        return {"front": attrs["photo"], "selfie": attrs["selfie"]}


class DriverLicenseUploadSerializer(serializers.Serializer):
    front = serializers.ImageField()
    back = serializers.ImageField()
    selfie = serializers.ImageField(help_text="a selfie holding the license")


class DocumentStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = ["kind", "status", "created_at"]
