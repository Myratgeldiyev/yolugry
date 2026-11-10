"""Plan checks used by other apps. Stripe subscriptions arrive in Sprint 6."""


def has_premium(user) -> bool:
    """Premium drivers get unlimited trips, a badge and higher search ranking."""
    return False
