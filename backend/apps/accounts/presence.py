"""Online status from `User.last_seen`.

Every open app keeps a notification socket that pings every HEARTBEAT seconds
and refreshes `last_seen`. A user counts as online while the last ping is
younger than ONLINE_WINDOW, so several tabs need no connection counting and
a closed tab goes offline by itself.
"""

from datetime import timedelta

from django.utils import timezone

HEARTBEAT = timedelta(seconds=45)
ONLINE_WINDOW = timedelta(seconds=90)


def touch(user_id) -> None:
    from .models import User

    User.objects.filter(pk=user_id).update(last_seen=timezone.now())


def is_online(user) -> bool:
    return bool(user.last_seen and timezone.now() - user.last_seen < ONLINE_WINDOW)
