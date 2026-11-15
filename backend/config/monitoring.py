"""Optional Sentry error monitoring.

Off unless SENTRY_DSN is set. The Django integration is picked up on its own;
user data (emails, IPs, cookies) is not sent.
"""


def init_sentry(dsn: str, environment: str, traces_sample_rate: float) -> bool:
    if not dsn:
        return False
    import sentry_sdk

    sentry_sdk.init(
        dsn=dsn,
        environment=environment,
        traces_sample_rate=traces_sample_rate,
        send_default_pii=False,
    )
    return True
