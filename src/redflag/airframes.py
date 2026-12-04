"""Mission design series and the shops on each roster.

Loaded from catalog.json, which is generated from the game's content
(src/content/airframes.ts) by `npm run export:redflag`.
"""

from __future__ import annotations

from redflag.catalog import load_catalog
from redflag.models import Airframe

AIRFRAMES: tuple[Airframe, ...] = load_catalog()[0]

_BY_ID = {airframe.id: airframe for airframe in AIRFRAMES}


def airframe_by_id(airframe_id: str) -> Airframe | None:
    return _BY_ID.get(airframe_id)
