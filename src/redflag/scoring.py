"""Strike count and rank for a RED FLAG training session."""

from __future__ import annotations

from redflag.models import Phase, Rank

MAX_STRIKES = 3


def rank_for(phase: Phase, strikes: int) -> Rank:
    if phase == "hung" or strikes >= MAX_STRIKES:
        return "hung"
    if phase != "cleared":
        return "bronze"
    if strikes <= 0:
        return "gold"
    if strikes == 1:
        return "silver"
    return "bronze"


def rank_label(rank: Rank) -> str:
    labels: dict[Rank, str] = {
        "gold": "GOLD WRENCH",
        "silver": "SILVER WRENCH",
        "bronze": "BRONZE WRENCH",
        "hung": "HUNG SORTIE",
    }
    return labels[rank]
