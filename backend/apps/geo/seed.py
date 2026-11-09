"""Load Turkmenistan regions and cities. Idempotent: matched by slug, names updated."""

import json
from pathlib import Path

DATA_FILE = Path(__file__).parent / "data" / "turkmenistan.json"
LANGS = ("en", "tk", "ru")


def _names(item):
    return {"name": item["en"], **{f"name_{lang}": item[lang] for lang in LANGS}}


def seed_geo(Region, City):
    """Takes model classes so data migrations can pass historical models."""
    data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    for r in data["regions"]:
        region, _ = Region.objects.update_or_create(
            slug=r["slug"], defaults={"order": r["order"], **_names(r)}
        )
        for c in r["cities"]:
            City.objects.update_or_create(
                slug=c["slug"], defaults={"region": region, "order": c["order"], **_names(c)}
            )
