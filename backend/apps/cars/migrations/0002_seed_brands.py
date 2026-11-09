from django.db import migrations

from apps.cars.seed import seed_cars


def forwards(apps, schema_editor):
    seed_cars(apps.get_model("cars", "CarBrand"), apps.get_model("cars", "CarModel"))


class Migration(migrations.Migration):
    dependencies = [("cars", "0001_initial")]

    operations = [migrations.RunPython(forwards, migrations.RunPython.noop)]
