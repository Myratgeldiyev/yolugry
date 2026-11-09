"""Default content so a fresh deployment is never empty. Only fills what is missing."""

import json
from pathlib import Path

DATA_FILE = Path(__file__).parent / "data" / "defaults.json"
LANGS = ("en", "tk", "ru")


def seed_content(Page, Contact, SiteMeta):
    data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    for kind, texts in data["pages"].items():
        Page.objects.get_or_create(
            kind=kind,
            defaults={
                "description": texts["en"],
                **{f"description_{lang}": texts[lang] for lang in LANGS},
            },
        )
    if not Contact.objects.exists():
        for order, c in enumerate(data["contacts"]):
            Contact.objects.create(
                order=order,
                name=c["en"][0],
                description=c["en"][1],
                **{f"name_{lang}": c[lang][0] for lang in LANGS},
                **{f"description_{lang}": c[lang][1] for lang in LANGS},
            )
    meta = data["meta"]
    SiteMeta.objects.get_or_create(
        pk=1,
        defaults={
            "title": meta["en"][0],
            "description": meta["en"][1],
            "keywords": meta["en"][2],
            **{f"title_{lang}": meta[lang][0] for lang in LANGS},
            **{f"description_{lang}": meta[lang][1] for lang in LANGS},
            **{f"keywords_{lang}": meta[lang][2] for lang in LANGS},
        },
    )
