"""Compile locale/*/LC_MESSAGES/*.po to .mo without GNU gettext.

Run after editing a .po file:  python scripts/compile_messages.py
The .mo files are committed so deploys need no gettext either.
"""

from pathlib import Path

import polib

LOCALE_DIR = Path(__file__).resolve().parent.parent / "locale"

for po_path in sorted(LOCALE_DIR.glob("*/LC_MESSAGES/*.po")):
    po = polib.pofile(str(po_path))
    po.save_as_mofile(str(po_path.with_suffix(".mo")))
    print(f"{po_path.relative_to(LOCALE_DIR)}: {len(po.translated_entries())} translated")
