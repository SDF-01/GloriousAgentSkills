"""Comprehend a writeup, then execute the actions in framework order."""

from __future__ import annotations

from dataclasses import dataclass, field

from redflag.afsc import CODE
from redflag.errors import FrameworkInvalid
from redflag.models import (
    SYMBOLS,
    ZONES,
    Choice,
    ExecuteKind,
    Framework,
    Job,
    Phase,
    Question,
    Step,
    Task,
    Turn,
    TurnStatus,
)
from redflag.scoring import MAX_STRIKES, rank_for, rank_label

BANNER = "RED FLAG training. Not a technical order. Not for live maintenance."


@dataclass
class Session:
    job: Job
    framework: Framework
    questions: tuple[Question, ...]
    steps: tuple[Step, ...]
    phase: Phase = "comprehend"
    done_questions: set[str] = field(default_factory=set)
    done_steps: set[str] = field(default_factory=set)
    strikes: int = 0
    last_reply: str = ""

    @property
    def banner(self) -> str:
        return BANNER

    def next_question(self) -> Question | None:
        for question in self.questions:
            if question.id not in self.done_questions:
                return question
        return None

    def open_steps(self) -> tuple[Step, ...]:
        if self.phase != "execute":
            return ()
        return tuple(step for step in self.steps if step.id in self._open_ids())

    def answer(self, question_id: str, choice_id: str) -> Turn:
        if self.phase == "hung":
            return self._turn(False, "hung", "The sortie is hung.", "")
        if self.phase != "comprehend":
            return self._turn(False, "blocked", "Comprehend is already complete.", "")
        question = next((item for item in self.questions if item.id == question_id), None)
        if question is None:
            return self._turn(False, "blocked", "That question is not on this writeup.", "")
        if question.id in self.done_questions:
            return self._turn(False, "blocked", "Already recorded.", question.section)
        if choice_id not in {choice.id for choice in question.choices}:
            return self._turn(False, "blocked", "That choice is not on this question.", question.section)
        if choice_id != question.correct_id:
            return self._miss("That does not match the writeup.", question.section)
        self.done_questions.add(question.id)
        if self.next_question() is None:
            self.phase = "execute"
            reply = "Comprehend is complete. Execute the next action."
        else:
            reply = f"Recorded. Section {question.section}."
        self.last_reply = reply
        return self._turn(True, "correct", reply, question.section)

    def call(self, step_id: str) -> Turn:
        if self.phase == "hung":
            return self._turn(False, "hung", "The sortie is hung.", "")
        if self.phase == "comprehend":
            return self._miss("Comprehend the writeup before calling a shop.", "")
        if self.phase == "cleared":
            return self._turn(False, "blocked", "This job is already clear.", "")
        step = next((item for item in self.steps if item.id == step_id), None)
        if step is None:
            return self._turn(False, "blocked", "That call is not on this job.", "")
        if step.id in self.done_steps:
            return self._turn(False, "blocked", "Already called.", step.section)
        if step.id not in self._open_ids():
            return self._miss(self._waiting(), step.section)
        self.done_steps.add(step.id)
        if len(self.done_steps) == len(self.steps):
            self.phase = "cleared"
        self.last_reply = step.reply
        status: TurnStatus = "cleared" if self.phase == "cleared" else "correct"
        return self._turn(True, status, step.reply, step.section)

    def debrief(self) -> str:
        sections: list[str] = []
        for section in (*(question.section for question in self.questions), *(step.section for step in self.steps)):
            if section not in sections:
                sections.append(section)
        listed = ", ".join(sections)
        rank = rank_label(rank_for(self.phase, self.strikes))
        return (
            f"{BANNER} Source: {self.framework.title}, {self.framework.date}. "
            f"Sections: {listed}. Result: {rank}."
        )

    def _open_ids(self) -> set[str]:
        open_ids: set[str] = set()
        index = 0
        steps = self.steps
        while index < len(steps):
            step = steps[index]
            if step.group:
                group: list[Step] = []
                cursor = index
                while cursor < len(steps) and steps[cursor].group == step.group:
                    group.append(steps[cursor])
                    cursor += 1
                if all(item.id in self.done_steps for item in group):
                    index = cursor
                    continue
                open_ids.update(item.id for item in group if item.id not in self.done_steps)
                return open_ids
            if step.id in self.done_steps:
                index += 1
                continue
            open_ids.add(step.id)
            return open_ids
        return open_ids

    def _waiting(self) -> str:
        names = [step.label for step in self.open_steps()]
        if not names:
            return "Still blocked."
        if len(names) == 1:
            return f"Still waiting on {names[0]}."
        if len(names) == 2:
            return f"Still waiting on {names[0]} and {names[1]}."
        return f"Still waiting on {', '.join(names[:-1])} and {names[-1]}."

    def _miss(self, reply: str, section: str) -> Turn:
        self.strikes += 1
        self.last_reply = reply
        if self.strikes >= MAX_STRIKES:
            self.phase = "hung"
            return self._turn(False, "hung", reply, section)
        return self._turn(False, "miss", reply, section)

    def _turn(self, ok: bool, status: TurnStatus, reply: str, section: str) -> Turn:
        return Turn(ok=ok, phase=self.phase, status=status, reply=reply, section=section)


def open_session(job: Job, framework: Framework) -> Session:
    check_id = framework.decisions.checks.get(job.id, job.correct_check_id)
    if check_id not in {item.id for item in job.checks}:
        raise FrameworkInvalid(f"{job.id} check decision is not on that job.")
    tasks = _ordered_tasks(job, framework)
    steps = _steps(job, framework, tasks)
    ids = [step.id for step in steps]
    duplicates = sorted({step_id for step_id in ids if ids.count(step_id) > 1})
    if duplicates:
        # A framework section id equal to a task id made two steps share one id;
        # calling it once marked both done, so the session could never clear.
        raise FrameworkInvalid(
            f"{job.id} has duplicate step ids {', '.join(duplicates)}; rename the framework section."
        )
    return Session(
        job=job,
        framework=framework,
        questions=_questions(job, framework, check_id),
        steps=steps,
    )


def _ordered_tasks(job: Job, framework: Framework) -> tuple[Task, ...]:
    order = framework.decisions.task_orders.get(job.id)
    if order is None:
        return job.tasks
    by_id = {task.id: task for task in job.tasks}
    if set(order) != set(by_id) or len(order) != len(by_id):
        raise FrameworkInvalid(f"{job.id} task order does not match the job.")
    return tuple(by_id[task_id] for task_id in order)


def _questions(job: Job, framework: Framework, check_id: str) -> tuple[Question, ...]:
    built: list[Question] = []
    for section in framework.comprehend:
        if section.asks == "symbol":
            built.append(
                Question(
                    id=section.id,
                    section=section.section,
                    prompt="What symbol is on this writeup?",
                    choices=tuple(Choice(symbol, symbol) for symbol in SYMBOLS),
                    correct_id=job.symbol,
                )
            )
        elif section.asks == "system":
            decoy = next(item.label for item in job.checks if item.id != check_id)
            built.append(
                Question(
                    id=section.id,
                    section=section.section,
                    prompt="Which finding matches the writeup?",
                    choices=(Choice("finding", job.finding), Choice("decoy", decoy)),
                    correct_id="finding",
                )
            )
        elif section.asks == "zone":
            built.append(
                Question(
                    id=section.id,
                    section=section.section,
                    prompt="Which zone is the discrepancy in?",
                    choices=tuple(Choice(zone, zone) for zone in ZONES),
                    correct_id=job.zone,
                )
            )
        elif section.asks == "check":
            built.append(
                Question(
                    id=section.id,
                    section=section.section,
                    prompt="Which check matches the discrepancy?",
                    choices=tuple(Choice(item.id, item.label) for item in job.checks),
                    correct_id=check_id,
                )
            )
    return tuple(built)


def _steps(job: Job, framework: Framework, tasks: tuple[Task, ...]) -> tuple[Step, ...]:
    steps: list[Step] = []
    for section in framework.execute:
        kind: ExecuteKind = section.kind
        if kind == "log":
            steps.append(
                _desk(
                    section.id,
                    section.section,
                    "log",
                    "RADIO THE EXPEDITER",
                    "EXPEDITER",
                    "The Expediter opened the debrief and is standing by for support requests.",
                )
            )
        elif kind == "dispatch" and job.dispatch:
            steps.append(
                _desk(
                    section.id,
                    section.section,
                    "dispatch",
                    "REQUEST EXCEPTIONAL RELEASE",
                    "PROSUPER",
                    "The Pro Super signed exceptional release. The aircraft may launch.",
                )
            )
        elif kind == "equipment" and job.equipment:
            equipment = job.equipment
            steps.append(
                _desk(
                    section.id,
                    section.section,
                    "equipment",
                    f"DELIVER {equipment}",
                    CODE["age"],
                    f"AGE delivered the {equipment.lower()}.",
                )
            )
        elif kind == "task":
            group = section.id if job.parallel and len(tasks) > 1 else None
            for task in tasks:
                steps.append(
                    Step(
                        id=task.id,
                        section=section.section,
                        kind="task",
                        label=task.label,
                        afsc_code=task.afsc_code,
                        reply=task.reply,
                        group=group,
                    )
                )
        elif kind == "ops":
            steps.append(_desk(section.id, section.section, "ops", "OPERATIONAL CHECK", "OPS", "The operational check passed."))
        elif kind == "clear" and job.symbol == "RED X":
            steps.append(
                _desk(
                    section.id,
                    section.section,
                    "clear",
                    "7 LEVEL CLEARS THE RED X",
                    "CLEAR",
                    "A 7-level cleared the symbol.",
                )
            )
    return tuple(steps)


def _desk(
    step_id: str,
    section: str,
    kind: ExecuteKind,
    label: str,
    afsc_code: str,
    reply: str,
) -> Step:
    return Step(
        id=step_id,
        section=section,
        kind=kind,
        label=label,
        afsc_code=afsc_code,
        reply=reply,
    )
