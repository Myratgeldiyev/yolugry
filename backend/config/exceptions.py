"""Error shape the frontend reads: {"message": "...", "errors": {field: [...]}}."""

from rest_framework.views import exception_handler


def _first_message(data, field=None):
    if isinstance(data, list) and data:
        return _first_message(data[0], field)
    if isinstance(data, dict) and data:
        key, value = next(iter(data.items()))
        return _first_message(value, None if key == "non_field_errors" else key)
    text = str(data)
    return f"{field}: {text}" if field else text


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
