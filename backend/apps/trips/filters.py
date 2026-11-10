"""Lenient query-param parsing: the frontend sends empty strings and stray characters."""

import re
from datetime import date, datetime, time

_TIME = re.compile(r"(\d{1,2}):(\d{2})")


def int_param(params, name, minimum=None):
    raw = str(params.get(name, "")).strip()
    if not raw.isdigit():
        return None
    value = int(raw)
    return max(value, minimum) if minimum is not None else value


def date_param(params, name) -> date | None:
    raw = str(params.get(name, "")).strip()[:10]
    try:
        return datetime.strptime(raw, "%Y-%m-%d").date()
    except ValueError:
        return None


def time_param(params, name) -> time | None:
    match = _TIME.search(str(params.get(name, "")))
    if not match:
        return None
    hours, minutes = int(match.group(1)), int(match.group(2))
    if hours > 23 or minutes > 59:
        return None
    return time(hours, minutes)


def apply_trip_filters(qs, params):
    """Shared by search and availability."""
    if (from_city := int_param(params, "from_city")) is not None:
        qs = qs.filter(from_city_id=from_city)
    if (to_city := int_param(params, "to_city")) is not None:
        qs = qs.filter(to_city_id=to_city)
    if (seats := int_param(params, "person_count", minimum=1)) is not None:
        qs = qs.filter(free_seats_db__gte=seats)
    if (start := time_param(params, "start_time_from")) is not None:
        qs = qs.filter(start_time__gte=start)
    if (end := time_param(params, "start_time_to")) is not None:
        qs = qs.filter(start_time__lte=end)
    return qs
