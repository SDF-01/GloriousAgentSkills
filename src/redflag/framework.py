"""Load a local framework outline. This module does not read the protected PDF."""

from __future__ import annotations

import json
import logging
import os
from pathlib import Path

from redflag.errors import FrameworkInvalid, SourceMissing
from redflag.models import (
    ASKS,
    EXECUTE_KINDS,
    Asks,
    ComprehendSection,
    Decisions,
    ExecuteKind,
    ExecuteSection,
    Framework,
)

logger = logging.getLogger("redflag")

FRAMEWORK_FILENAME = "framework.json"
ENV_VAR = "REDFLAG_TTP_DIR"

_MISSING = (
    "RED FLAG will not run a live session. Set REDFLAG_TTP_DIR to a local folder "
    "that contains framework.json. The protected PDF is not read."
)


def live_framework() -> Framework:
    """Load the outline named by REDFLAG_TTP_DIR."""
    raw_dir = os.environ.get(ENV_VAR, "").strip()
    if not raw_dir:
        raise SourceMissing(_MISSING)
    directory = Path(raw_dir)
    path = directory / FRAMEWORK_FILENAME
    if path.suffix.lower() == ".pdf" or not path.is_file():
        raise SourceMissing(_MISSING)
    return load_framework(path)


def load_framework(path: Path) -> Framework:
    """Load a framework JSON file from an explicit path."""
    if path.suffix.lower() == ".pdf":
        raise SourceMissing(
            "RED FLAG does not read the protected PDF. Save framework.json in the local folder."
        )
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except OSError as exc:
        raise SourceMissing(_MISSING) from exc
    except json.JSONDecodeError as exc:
        raise FrameworkInvalid(f"{path.name} is not valid JSON.") from exc
    framework = _parse(payload)
    logger.info("Loaded local framework %s dated %s", framework.title, framework.date)
    return framework


def _parse(payload: object) -> Framework:
    data = _object(payload, "framework")
    title = _text(data, "title")
    date = _text(data, "date")
    source_id = _text(data, "sourceId")
    note = _text(data, "note")
    comprehend = tuple(_comprehend(item, index) for index, item in enumerate(_list(data, "comprehend")))
    execute = tuple(_execute(item, index) for index, item in enumerate(_list(data, "execute")))
    decisions = _decisions(data.get("decisions", {}))
    _require_questions(comprehend)
    _require_unique(comprehend, execute)
    if not execute:
        raise FrameworkInvalid("framework execute needs at least one section.")
    if sum(1 for section in execute if section.kind == "task") != 1:
        # Without a task section a job "clears" with no specialist ever called;
        # two would list every task twice.
        raise FrameworkInvalid("framework execute needs exactly one task section.")
    return Framework(
        title=title,
        date=date,
        source_id=source_id,
        note=note,
        comprehend=comprehend,
        execute=execute,
        decisions=decisions,
    )


def _comprehend(item: object, index: int) -> ComprehendSection:
    data = _object(item, f"comprehend[{index}]")
    asks = _text(data, "asks")
    if asks not in ASKS:
        raise FrameworkInvalid(f"comprehend[{index}] asks is not a known question.")
    return ComprehendSection(id=_text(data, "id"), section=_text(data, "section"), asks=_as_asks(asks))


def _execute(item: object, index: int) -> ExecuteSection:
    data = _object(item, f"execute[{index}]")
    kind = _text(data, "kind")
    if kind not in EXECUTE_KINDS:
        raise FrameworkInvalid(f"execute[{index}] kind is not a known action.")
    return ExecuteSection(id=_text(data, "id"), section=_text(data, "section"), kind=_as_kind(kind))


def _decisions(value: object) -> Decisions:
    if value is None:
        value = {}
    data = _object(value, "decisions")
    checks_raw = data.get("checks", {})
    orders_raw = data.get("taskOrders", {})
    checks_obj = _object(checks_raw, "decisions.checks")
    orders_obj = _object(orders_raw, "decisions.taskOrders")
    checks = {key: _string(item, f"decisions.checks.{key}") for key, item in checks_obj.items()}
    orders: dict[str, tuple[str, ...]] = {}
    for key, item in orders_obj.items():
        if not isinstance(item, list) or not item or not all(isinstance(part, str) and part for part in item):
            raise FrameworkInvalid(f"decisions.taskOrders.{key} must be a list of task ids.")
        orders[key] = tuple(item)
    return Decisions(checks=checks, task_orders=orders)


def _require_questions(sections: tuple[ComprehendSection, ...]) -> None:
    found = {section.asks for section in sections}
    if found != ASKS:
        raise FrameworkInvalid("comprehend must ask symbol, system, zone, and check.")


def _require_unique(
    comprehend: tuple[ComprehendSection, ...],
    execute: tuple[ExecuteSection, ...],
) -> None:
    seen: set[str] = set()
    ids = [section.id for section in comprehend]
    ids.extend(section.id for section in execute)
    for section_id in ids:
        if section_id in seen:
            raise FrameworkInvalid(f"Duplicate section id {section_id}.")
        seen.add(section_id)


def _object(value: object, label: str) -> dict[str, object]:
    if not isinstance(value, dict):
        raise FrameworkInvalid(f"{label} must be an object.")
    parsed: dict[str, object] = {}
    for key, item in value.items():
        if not isinstance(key, str):
            raise FrameworkInvalid(f"{label} has a non-string key.")
        parsed[key] = item
    return parsed


def _list(data: dict[str, object], key: str) -> list[object]:
    value = data.get(key)
    if not isinstance(value, list):
        raise FrameworkInvalid(f"{key} must be a list.")
    return list(value)


def _text(data: dict[str, object], key: str) -> str:
    return _string(data.get(key), key)


def _string(value: object, label: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise FrameworkInvalid(f"{label} must be a non-empty string.")
    return value.strip()


def _as_asks(value: str) -> Asks:
    if value == "symbol":
        return "symbol"
    if value == "system":
        return "system"
    if value == "zone":
        return "zone"
    if value == "check":
        return "check"
    raise FrameworkInvalid(f"Unknown comprehend question {value}.")


def _as_kind(value: str) -> ExecuteKind:
    if value == "log":
        return "log"
    if value == "dispatch":
        return "dispatch"
    if value == "equipment":
        return "equipment"
    if value == "task":
        return "task"
    if value == "ops":
        return "ops"
    if value == "clear":
        return "clear"
    raise FrameworkInvalid(f"Unknown execute kind {value}.")
