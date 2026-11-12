from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from . import views

urlpatterns = [
    path("auth/register", views.RegisterView.as_view(), name="auth-register"),
    path("auth/login", views.LoginView.as_view(), name="auth-login"),
    path("auth/google", views.GoogleLoginView.as_view(), name="auth-google"),
    path("auth/token/refresh", TokenRefreshView.as_view(), name="auth-token-refresh"),
    path("auth/password/reset", views.PasswordResetView.as_view(), name="auth-password-reset"),
    path(
        "auth/password/reset/confirm",
        views.PasswordResetConfirmView.as_view(),
        name="auth-password-reset-confirm",
    ),
    path("user", views.MeView.as_view(), name="user-me"),
    path("profiles/<int:pk>", views.PublicProfileView.as_view(), name="profile-detail"),
    path("user/verify-passport", views.PassportUploadView.as_view(), name="verify-passport"),
    path(
        "user/verify-driver-license",
        views.DriverLicenseUploadView.as_view(),
        name="verify-driver-license",
    ),
]
