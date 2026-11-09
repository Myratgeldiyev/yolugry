from django.db import migrations

from apps.geo.seed import seed_geo


def forwards(apps, schema_editor):
    seed_geo(apps.get_model("geo", "Region"), apps.get_model("geo", "City"))


class Migration(migrations.Migration):
    dependencies = [("geo", "0001_initial")]

    operations = [migrations.RunPython(forwards, migrations.RunPython.noop)]
