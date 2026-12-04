"""Typed records for the RED FLAG training apparatus."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

Category = Literal["fighters", "cargo", "refuelers", "bombers", "surveillance", "helicopters"]
Zone = Literal["nose", "cockpit", "engine", "wing", "gear", "tail", "bay", "fuselage", "station"]
Symbol = Literal["RED X", "RED DASH", "RED DIAGONAL"]
Asks = Literal["symbol", "system", "zone", "check"]
ExecuteKind = Literal["log", "dispatch", "equipment", "task", "ops", "clear"]
Phase = Literal["comprehend", "execute", "cleared", "hung"]
TurnStatus = Literal["miss", "correct", "blocked", "cleared", "hung"]
Rank = Literal["gold", "silver", "bronze", "hung"]

ZONES: tuple[Zone, ...] = (
    "nose",
    "cockpit",
    "engine",
    "wing",
    "gear",
    "tail",
    "bay",
    "fuselage",
    "station",
)
SYMBOLS: tuple[Symbol, ...] = ("RED X", "RED DASH", "RED DIAGONAL")
ASKS: frozenset[str] = frozenset({"symbol", "system", "zone", "check"})
EXECUTE_KINDS: frozenset[str] = frozenset(
    {"log", "dispatch", "equipment", "task", "ops", "clear"}
)


@dataclass(frozen=True)
class Check:
    id: str
    label: str


@dataclass(frozen=True)
class Task:
    id: str
    afsc_code: str
    label: str
    reply: str


@dataclass(frozen=True)
class Job:
    id: str
    airframe_id: str
    title: str
    symbol: Symbol
    lines: tuple[str, ...]
    finding: str
    checks: tuple[Check, ...]
    correct_check_id: str
    zone: Zone
    objective: str
    tasks: tuple[Task, ...]
    parallel: bool = False
    dispatch: bool = True
    equipment: str | None = None
    tutorial: bool = False
    sme_review: Literal["required"] = "required"


@dataclass(frozen=True)
class Airframe:
    id: str
    mds: str
    name: str
    category: Category
    tail: str
    roster: tuple[str, ...]


@dataclass(frozen=True)
class ComprehendSection:
    id: str
    section: str
    asks: Asks


@dataclass(frozen=True)
class ExecuteSection:
    id: str
    section: str
    kind: ExecuteKind


@dataclass(frozen=True)
class Decisions:
    checks: dict[str, str]
    task_orders: dict[str, tuple[str, ...]]


@dataclass(frozen=True)
class Framework:
    title: str
    date: str
    source_id: str
    note: str
    comprehend: tuple[ComprehendSection, ...]
    execute: tuple[ExecuteSection, ...]
    decisions: Decisions


@dataclass(frozen=True)
class Choice:
    id: str
    label: str


@dataclass(frozen=True)
class Question:
    id: str
    section: str
    prompt: str
    choices: tuple[Choice, ...]
    correct_id: str


@dataclass(frozen=True)
class Step:
    id: str
    section: str
    kind: ExecuteKind
    label: str
    afsc_code: str
    reply: str
    group: str | None = None


@dataclass(frozen=True)
class Turn:
    ok: bool
    phase: Phase
    status: TurnStatus
    reply: str
    section: str
