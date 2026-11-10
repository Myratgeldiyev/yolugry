from django.db import migrations

REASONS = [
    # (role, en, tk, ru)
    ("any", "My plans changed", "Meýilnamalarym üýtgedi", "Мои планы изменились"),
    ("passenger", "I found another ride", "Başga ulag tapdym", "Я нашёл другую поездку"),
    ("driver", "My car is not available", "Ulagym elýeterli däl", "Моя машина недоступна"),
    ("any", "I am not feeling well", "Özümi gowy duýamok", "Я плохо себя чувствую"),
    ("driver", "Not enough passengers", "Ýolagçy ýeterlik däl", "Недостаточно пассажиров"),
    ("any", "Other", "Başga sebäp", "Другое"),
]


def forwards(apps, schema_editor):
    CancelReason = apps.get_model("trips", "CancelReason")
    if CancelReason.objects.exists():
        return
    for order, (role, en, tk, ru) in enumerate(REASONS):
        CancelReason.objects.create(
            role=role, order=order, description=en,
            description_en=en, description_tk=tk, description_ru=ru,
        )  # fmt: skip


class Migration(migrations.Migration):
    dependencies = [("trips", "0001_initial")]

    operations = [migrations.RunPython(forwards, migrations.RunPython.noop)]
