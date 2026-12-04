"""Command line for the local RED FLAG training apparatus."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from redflag.airframes import AIRFRAMES
from redflag.errors import CatalogError, FrameworkInvalid, SourceMissing
from redflag.framework import live_framework, load_framework
from redflag.jobs import job_by_id, jobs_for
from redflag.models import Framework, Job, Question
from redflag.session import open_session

BANNER = "RED FLAG training. Not a technical order. Not for live maintenance."


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="redflag",
        description="RED FLAG local training apparatus. Not a technical order.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("airframes", help="List mission design series.")

    jobs = sub.add_parser("jobs", help="List fictional jobs for one aircraft.")
    jobs.add_argument("airframe")

    play = sub.add_parser("play", help="Comprehend a writeup, then execute the framework order.")
    play.add_argument("airframe")
    play.add_argument("job")
    play.add_argument(
        "--framework",
        help="Path to a local framework.json. Defaults to REDFLAG_TTP_DIR.",
    )

    args = parser.parse_args(argv)
    try:
        if args.command == "airframes":
            return _airframes()
        if args.command == "jobs":
            return _jobs(args.airframe)
        if args.command == "play":
            return _play_command(args.airframe, args.job, args.framework)
    except (CatalogError, FrameworkInvalid) as exc:
        print(str(exc), file=sys.stderr)
        return 1
    except SourceMissing as exc:
        print(str(exc), file=sys.stderr)
        return 2
    except KeyboardInterrupt:
        # Ctrl+C at a prompt used to end in a Python traceback.
        print("\nStopped.", file=sys.stderr)
        return 130
    print("Unknown command.", file=sys.stderr)
    return 1


def _airframes() -> int:
    print(BANNER)
    for airframe in AIRFRAMES:
        print(f"{airframe.mds}  {airframe.name}  {airframe.id}  {airframe.category}")
    return 0


def _jobs(airframe_id: str) -> int:
    airframe = next((item for item in AIRFRAMES if item.id == airframe_id), None)
    if airframe is None:
        raise CatalogError(f"Unknown airframe {airframe_id}.")
    print(BANNER)
    print(f"{airframe.mds} jobs are training fiction.")
    # Symbol and zone are answers to the comprehend questions, so the list leaves them out.
    for job in jobs_for(airframe):
        print(f"{job.id}  {job.title}")
    return 0


def _play_command(airframe_id: str, job_id: str, framework_path: str | None) -> int:
    job = job_by_id(airframe_id, job_id)
    framework = load_framework(Path(framework_path)) if framework_path else live_framework()
    return _play(job, framework)


def _play(job: Job, framework: Framework) -> int:
    session = open_session(job, framework)
    print(session.banner)
    print(f"Source: {framework.title} ({framework.date})")
    # The symbol is the first comprehend answer, so the header shows only the title.
    print(job.title)
    for line in job.lines:
        print(line)
    while session.phase == "comprehend":
        question = session.next_question()
        if question is None:
            break
        print(f"[{question.section}] {question.prompt}")
        # Numbered, not by id: ids such as "finding" / "decoy" gave the answer away.
        for number, choice in enumerate(question.choices, start=1):
            print(f"  {number}: {choice.label}")
        try:
            raw = input("choice: ")
        except EOFError:
            print("Stopped.", file=sys.stderr)
            return 1
        turn = session.answer(question.id, _choice_id(question, raw.strip()))
        print(turn.reply)
    while session.phase == "execute":
        # Every call on the job, in label order. Listing only the open step printed
        # the next correct answer.
        print("Calls on this job:")
        for step in sorted(session.steps, key=lambda item: item.label):
            done = " (done)" if step.id in session.done_steps else ""
            print(f"  {step.id}: {step.label}{done}")
        try:
            raw = input("call: ")
        except EOFError:
            print("Stopped.", file=sys.stderr)
            return 1
        turn = session.call(raw.strip())
        print(turn.reply)
    print(session.debrief())
    if session.phase == "cleared":
        return 0
    return 1


def _choice_id(question: Question, raw: str) -> str:
    """Map a 1-based option number to its choice id; anything else is passed through."""
    if raw.isdigit() and 1 <= int(raw) <= len(question.choices):
        return question.choices[int(raw) - 1].id
    return raw


if __name__ == "__main__":
    raise SystemExit(main())
