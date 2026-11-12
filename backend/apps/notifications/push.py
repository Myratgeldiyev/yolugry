"""FCM push over the HTTP v1 API.

Off unless FCM_CREDENTIALS holds a Firebase service-account JSON. A token
that FCM reports as unknown is deactivated so it is not tried again.
"""

import json
import logging
from functools import cache

from django.conf import settings
from django.utils import translation

log = logging.getLogger(__name__)
SCOPE = "https://www.googleapis.com/auth/firebase.messaging"
GONE = {"NOT_FOUND", "UNREGISTERED", "INVALID_ARGUMENT"}


@cache
def _session():
    from google.auth.transport.requests import AuthorizedSession
    from google.oauth2 import service_account

    info = json.loads(settings.FCM_CREDENTIALS)
    creds = service_account.Credentials.from_service_account_info(info, scopes=[SCOPE])
    return AuthorizedSession(creds), info["project_id"]


def enabled() -> bool:
    return bool(settings.FCM_CREDENTIALS)


def send(n) -> None:
    if not enabled():
        return
    from . import messages

    devices = list(n.user.devices.filter(active=True))
    if not devices:
        return
    session, project = _session()
    url = f"https://fcm.googleapis.com/v1/projects/{project}/messages:send"
    for device in devices:
        with translation.override(device.language):
            body = messages.render(n)
        link = f"{settings.FRONTEND_URL}/{device.language}/user/notifications"
        payload = {
            "message": {
                "token": device.registration_id,
                "notification": {"title": "Yolugry", "body": body},
                "webpush": {"fcm_options": {"link": link}},
                "data": {"notification_id": str(n.id), "type": n.type},
            }
        }
        try:
            res = session.post(url, json=payload, timeout=5)
        except Exception:
            log.exception("FCM request failed for device %s", device.id)
            continue
        if res.status_code == 200:
            continue
        status = res.json().get("error", {}).get("status", "") if res.content else ""
        if res.status_code in (400, 404) and status in GONE:
            device.active = False
            device.save(update_fields=["active"])
        else:
            log.warning("FCM %s for device %s: %s", res.status_code, device.id, res.text[:200])
