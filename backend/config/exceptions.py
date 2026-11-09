"""Error shape the frontend reads: {"message": "...", "errors": {field: [...]}}."""

from rest_framework.views import exception_handler


def _first_message(data):
    """First human-readable error; field names stay in `errors` for forms."""
    if isinstance(data, list) and data:
        return _first_message(data[0])
    if isinstance(data, dict) and data:
        return _first_message(next(iter(data.values())))
    return str(data)


def api_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is None:
        return None

    data = response.data
    if isinstance(data, dict) and set(data) <= {"detail", "code", "messages"}:
        response.data = {"message": str(data.get("detail", ""))}
    else:
        response.data = {"message": _first_message(data), "errors": data}
    return response
