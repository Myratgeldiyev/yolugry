import sentry_sdk

from config.monitoring import init_sentry


def test_off_without_dsn(monkeypatch):
    calls = []
    monkeypatch.setattr(sentry_sdk, "init", lambda **kw: calls.append(kw))
    assert init_sentry("", "production", 0.0) is False
    assert calls == []


def test_sends_no_user_data(monkeypatch):
    calls = []
    monkeypatch.setattr(sentry_sdk, "init", lambda **kw: calls.append(kw))
    assert init_sentry("https://key@o0.ingest.sentry.io/1", "staging", 0.1) is True
    (kw,) = calls
    assert kw["environment"] == "staging" and kw["traces_sample_rate"] == 0.1
    assert kw["send_default_pii"] is False
