"""Load common car brands and models. Idempotent: existing rows are kept."""

import json
from pathlib import Path

DATA_FILE = Path(__file__).parent / "data" / "brands.json"


def seed_cars(CarBrand, CarModel):
    data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    for order, (brand_name, models) in enumerate(data.items(), start=1):
        brand, _ = CarBrand.objects.get_or_create(name=brand_name, defaults={"order": order})
        for model_name in models:
            CarModel.objects.get_or_create(brand=brand, name=model_name)
