"""Google Sign-In: verify an ID token from Google Identity Services and map it to a User."""

from dataclasses import dataclass

from django.conf import settings
from django.db import transaction
from django.utils.translation import gettext as _
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token

from .models import User


class GoogleAuthError(Exception):
    pass


@dataclass
class GoogleIdentity:
    sub: str
    email: str
    first_name: str
    last_name: str


def verify_id_token(token: str) -> GoogleIdentity:
    """Check signature, audience (our client ID) and expiry with Google's public keys."""
    try:
        claims = id_token.verify_oauth2_token(
            token, google_requests.Request(), settings.GOOGLE_CLIENT_ID
        )
    except ValueError as exc:
        raise GoogleAuthError(_("Invalid Google token.")) from exc
    if not claims.get("email") or not claims.get("email_verified"):
        raise GoogleAuthError(_("Google account has no verified email."))
    return GoogleIdentity(
        sub=claims["sub"],
        email=claims["email"].lower(),
        first_name=claims.get("given_name", ""),
        last_name=claims.get("family_name", ""),
    )


@transaction.atomic
def user_for_identity(identity: GoogleIdentity) -> User:
    """Find by Google ID, else link an existing account with the same email, else create."""
    user = User.objects.filter(google_sub=identity.sub).first()
    if user:
        return user
    user = User.objects.select_for_update().filter(email__iexact=identity.email).first()
    if user:
        user.google_sub = identity.sub
        user.save(update_fields=["google_sub"])
        return user
    return User.objects.create_user(
        email=identity.email,
        first_name=identity.first_name,
        last_name=identity.last_name,
        google_sub=identity.sub,
    )
