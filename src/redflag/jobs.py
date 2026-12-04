"""Fictional maintenance jobs for every mission design in the training catalog.

Loaded from catalog.json, which is generated from the game's content
(src/content/sorties) by `npm run export:redflag`, so the trainer and the game
teach the same jobs. Step order still comes from the local framework.
"""

from __future__ import annotations

from redflag.airframes import AIRFRAMES
from redflag.catalog import load_catalog
from redflag.errors import CatalogError
from redflag.models import Airframe, Job

_JOBS: dict[str, tuple[Job, ...]] = load_catalog()[1]


def jobs_for(airframe: Airframe) -> tuple[Job, ...]:
    return _JOBS.get(airframe.id, ())


def job_by_id(airframe_id: str, job_id: str) -> Job:
    airframe = next((item for item in AIRFRAMES if item.id == airframe_id), None)
    if airframe is None:
        raise CatalogError(f"Unknown airframe {airframe_id}.")
    job = next((item for item in jobs_for(airframe) if item.id == job_id), None)
    if job is None:
        raise CatalogError(f"Unknown job {job_id} on {airframe.mds}.")
    return job
