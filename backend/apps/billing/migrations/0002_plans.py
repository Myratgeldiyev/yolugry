from django.db import migrations

PLANS = [
    {
        "slug": "monthly",
        "duration_days": 30,
        "price": "99.00",
        "stripe_amount": 499,
        "discount_percent": 0,
        "order": 1,
        "name": {"en": "Monthly", "tk": "Aýlyk", "ru": "Месячный"},
        "description": {
            "en": "Unlimited trips, higher place in search and the Premium badge for 30 days.",
            "tk": "30 günläp çäksiz syýahat, gözlegde ýokary orun we Premium nyşany.",
            "ru": "Безлимитные поездки, выше в поиске и значок Premium на 30 дней.",
        },
    },
    {
        "slug": "yearly",
        "duration_days": 365,
        "price": "990.00",
        "stripe_amount": 4999,
        "discount_percent": 17,
        "order": 2,
        "name": {"en": "Yearly", "tk": "Ýyllyk", "ru": "Годовой"},
        "description": {
            "en": "Everything in Monthly for a full year, two months free.",
            "tk": "Aýlyk meýilnamanyň hemmesi tutuş bir ýyl, iki aý mugt.",
            "ru": "Всё из месячного на целый год, два месяца бесплатно.",
        },
    },
]


def create_plans(apps, schema_editor):
    Plan = apps.get_model("billing", "Plan")
    for data in PLANS:
        names, descriptions = data["name"], data["description"]
        fields = {k: v for k, v in data.items() if k not in ("name", "description")}
        for lang in ("en", "tk", "ru"):
            fields[f"name_{lang}"] = names[lang]
            fields[f"description_{lang}"] = descriptions[lang]
        fields["name"], fields["description"] = names["en"], descriptions["en"]
        Plan.objects.update_or_create(slug=data["slug"], defaults=fields)


class Migration(migrations.Migration):
    dependencies = [("billing", "0001_initial")]

    operations = [migrations.RunPython(create_plans, migrations.RunPython.noop)]
