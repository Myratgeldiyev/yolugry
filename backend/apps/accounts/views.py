from django.conf import settings
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.utils.translation import get_language
from django.utils.translation import gettext as _
from drf_spectacular.utils import extend_schema
from rest_framework import generics, permissions, serializers, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from . import google, verification
from .models import Document, User
from .serializers import (
    DocumentStatusSerializer,
    DriverLicenseUploadSerializer,
    GoogleLoginSerializer,
    LoginSerializer,
    PassportUploadSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetSerializer,
    PublicProfileSerializer,
    RegisterSerializer,
    TokenResponseSerializer,
    UserProfileSerializer,
    check_password_strength,
    tokens_for,
)


class AuthView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []  # a stale token must not block login
    throttle_scope = "auth"


class RegisterView(AuthView):
    @extend_schema(request=RegisterSerializer, responses={201: TokenResponseSerializer})
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(tokens_for(user), status=status.HTTP_201_CREATED)


class LoginView(AuthView):
    @extend_schema(request=LoginSerializer, responses={200: TokenResponseSerializer})
    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        return Response(tokens_for(serializer.validated_data["user"]))


class GoogleLoginView(AuthView):
    @extend_schema(request=GoogleLoginSerializer, responses={200: TokenResponseSerializer})
    def post(self, request):
        if not settings.GOOGLE_CLIENT_ID:
            return Response(
                {"message": _("Google sign-in is not configured.")},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        serializer = GoogleLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            identity = google.verify_id_token(serializer.validated_data["id_token"])
        except google.GoogleAuthError as exc:
            return Response({"message": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        user = google.user_for_identity(identity)
        if not user.is_active:
            return Response(
                {"message": _("This account is disabled.")}, status=status.HTTP_403_FORBIDDEN
            )
        return Response(tokens_for(user))


class MessageSerializer(serializers.Serializer):
    message = serializers.CharField()


class PasswordResetView(AuthView):
    """Always answers 200 so the endpoint cannot be used to probe for accounts."""

    @extend_schema(request=PasswordResetSerializer, responses={200: MessageSerializer})
    def post(self, request):
        serializer = PasswordResetSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]
        user = User.objects.filter(email__iexact=email, is_active=True).first()
        if user and user.has_usable_password():
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            link = (
                f"{settings.FRONTEND_URL}/{get_language() or 'en'}"
                f"/reset-password?uid={uid}&token={token}"
            )
            send_mail(
                subject=_("Reset your Yolugry password"),
                message=_("Open this link to choose a new password:\n\n%(link)s") % {"link": link},
                from_email=None,
                recipient_list=[user.email],
            )
        return Response({"message": _("If the account exists, we sent a reset link.")})


class PasswordResetConfirmView(AuthView):
    @extend_schema(request=PasswordResetConfirmSerializer, responses={200: MessageSerializer})
    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        user = None
        try:
            user = User.objects.get(pk=force_str(urlsafe_base64_decode(data["uid"])))
        except (User.DoesNotExist, ValueError, TypeError, OverflowError):
            pass
        if user is None or not default_token_generator.check_token(user, data["token"]):
            raise serializers.ValidationError(_("This reset link is invalid or has expired."))

        check_password_strength(data["password"], user)
        user.set_password(data["password"])
        user.save(update_fields=["password"])
        return Response({"message": _("Password updated. You can log in now.")})


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        # The frontend sends PUT with only the fields it edits.
        kwargs["partial"] = True
        return super().update(request, *args, **kwargs)


class PublicProfileView(generics.RetrieveAPIView):
    serializer_class = PublicProfileSerializer
    permission_classes = [permissions.AllowAny]
    queryset = User.objects.filter(is_active=True)


class DocumentUploadView(APIView):
    """PUT the photos of a document; staff review it in the admin."""

    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]
    throttle_scope = "documents"
    kind = None
    serializer_class = None

    @extend_schema(responses={201: DocumentStatusSerializer})
    def put(self, request):
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        doc = verification.submit(request.user, self.kind, **serializer.validated_data)
        return Response(DocumentStatusSerializer(doc).data, status=status.HTTP_201_CREATED)


class PassportUploadView(DocumentUploadView):
    kind = Document.Kind.PASSPORT
    serializer_class = PassportUploadSerializer

    @extend_schema(request=PassportUploadSerializer, responses={201: DocumentStatusSerializer})
    def put(self, request):
        return super().put(request)


class DriverLicenseUploadView(DocumentUploadView):
    kind = Document.Kind.DRIVER_LICENSE
    serializer_class = DriverLicenseUploadSerializer

    @extend_schema(request=DriverLicenseUploadSerializer, responses={201: DocumentStatusSerializer})
    def put(self, request):
        return super().put(request)
