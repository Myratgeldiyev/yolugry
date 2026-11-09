from django.db import migrations

from apps.content.seed import seed_content


def forwards(apps, schema_editor):
    seed_content(
        apps.get_model("content", "Page"),
        apps.get_model("content", "Contact"),
        apps.get_model("content", "SiteMeta"),
    )


class Migration(migrations.Migration):
    dependencies = [("content", "0001_initial")]

    operations = [migrations.RunPython(forwards, migrations.RunPython.noop)]
