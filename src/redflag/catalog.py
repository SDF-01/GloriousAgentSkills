"""Job catalog generated from the game's content (catalog.json).

The trainer used to keep a hand-written copy of the airframes and job templates,
which drifted from the game. catalog.json is written by `npm run export:redflag`
from src/content, and a Vitest check fails when it is out of date.
Training fiction. Not a technical order.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import cast, get_args

from redflag.errors import CatalogError
from redflag.models import Airframe, Category, Check, Job, Symbol, Task, Zone

CATALOG_PATH = Path(__file__).with_name("catalog.json")


def load_catalog(path: Path = CATALOG_PATH) -> tuple[tuple[Airframe, ...], dict[str, tuple[Job, ...]]]:
    """Return (airframes, jobs keyed by airframe id, in the game's order)."""
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise CatalogError(f"{path.name} could not be read. Run npm run export:redflag.") from exc
    if not isinstance(payload, dict):
        raise CatalogError(f"{path.name} must be an object.")
    airframes = tuple(_airframe(item) for item in _items(payload, "airframes"))
    known = {airframe.id for airframe in airframes}
    jobs: dict[str, list[Job]] = {airframe.id: [] for airframe in airframes}
    for item in _items(payload, "jobs"):
        job = _job(item)
        if job.airframe_id not in known:
            raise CatalogError(f"{job.id} names unknown airframe {job.airframe_id}.")
        jobs[job.airframe_id].append(job)
    return airframes, {key: tuple(value) for key, value in jobs.items()}


def _items(payload: dict[str, object], key: str) -> list[dict[str, object]]:
    value = payload.get(key)
    if not isinstance(value, list) or not all(isinstance(item, dict) for item in value):
        raise CatalogError(f"catalog {key} must be a list of objects.")
    return value


def _text(item: dict[str, object], key: str) -> str:
    value = item.get(key)
    if not isinstance(value, str):
        raise CatalogError(f"catalog field {key} must be a string in {item.get('id')}.")
    return value


def _flag(item: dict[str, object], key: str) -> bool:
    value = item.get(key)
    if not isinstance(value, bool):
        raise CatalogError(f"catalog field {key} must be true or false in {item.get('id')}.")
    return value


def _strings(item: dict[str, object], key: str) -> tuple[str, ...]:
    value = item.get(key)
    if not isinstance(value, list) or not all(isinstance(part, str) for part in value):
        raise CatalogError(f"catalog field {key} must be a list of strings in {item.get('id')}.")
    return tuple(value)


def _category(value: str) -> Category:
    if value in get_args(Category):
        return cast(Category, value)
    raise CatalogError(f"Unknown category {value}.")


def _symbol(value: str) -> Symbol:
    if value in get_args(Symbol):
        return cast(Symbol, value)
    raise CatalogError(f"Unknown symbol {value}.")


def _zone(value: str) -> Zone:
    if value in get_args(Zone):
        return cast(Zone, value)
    raise CatalogError(f"Unknown zone {value}.")


def _airframe(item: dict[str, object]) -> Airframe:
    return Airframe(
        id=_text(item, "id"),
        mds=_text(item, "mds"),
        name=_text(item, "name"),
        category=_category(_text(item, "category")),
        tail=_text(item, "tail"),
        roster=_strings(item, "roster"),
    )


def _job(item: dict[str, object]) -> Job:
    checks = item.get("checks")
    tasks = item.get("tasks")
    if not isinstance(checks, list) or not all(isinstance(check, dict) for check in checks):
        raise CatalogError(f"catalog checks must be a list of objects in {item.get('id')}.")
    if not isinstance(tasks, list) or not tasks or not all(isinstance(task, dict) for task in tasks):
        raise CatalogError(f"catalog tasks must be a non-empty list of objects in {item.get('id')}.")
    equipment = item.get("equipment")
    if equipment is not None and not isinstance(equipment, str):
        raise CatalogError(f"catalog equipment must be a string or null in {item.get('id')}.")
    job = Job(
        id=_text(item, "id"),
        airframe_id=_text(item, "airframeId"),
        title=_text(item, "title"),
        symbol=_symbol(_text(item, "symbol")),
        lines=_strings(item, "lines"),
        finding=_text(item, "finding"),
        checks=tuple(Check(id=_text(check, "id"), label=_text(check, "label")) for check in checks),
        correct_check_id=_text(item, "correctCheckId"),
        zone=_zone(_text(item, "zone")),
        objective=_text(item, "objective"),
        tasks=tuple(
            Task(
                id=_text(task, "id"),
                afsc_code=_text(task, "afscCode"),
                label=_text(task, "label"),
                reply=_text(task, "reply"),
            )
            for task in tasks
        ),
        parallel=_flag(item, "parallel"),
        dispatch=_flag(item, "dispatch"),
        equipment=equipment,
        tutorial=_flag(item, "tutorial"),
    )
    if job.correct_check_id not in {check.id for check in job.checks}:
        raise CatalogError(f"{job.id} correct check is not one of its checks.")
    return job
