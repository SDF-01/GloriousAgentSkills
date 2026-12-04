"""Public specialty codes and duty titles used by the training catalog."""

from __future__ import annotations

CODE = {
    "crew_a10": "2A3X3E",
    "crew_f15": "2A3X3L",
    "crew_f16": "2A3X3M",
    "crew_f22": "2A3X7A",
    "crew_f35": "2A3X7B",
    "crew_c130": "2A5X1B",
    "crew_c5": "2A5X1C",
    "crew_c17": "2A5X1D",
    "crew_awacs": "2A5X1E",
    "crew_h60": "2A5X2A",
    "crew_kc135": "2A5X4A",
    "crew_kc46": "2A5X4C",
    "crew_b52": "2A5X4D",
    "crew_b1": "2A5X4E",
    "crew_b2": "2A5X4F",
    "avionics_a10": "2A3X4A",
    "avionics_f15": "2A3X4B",
    "avionics_f16": "2A3X4C",
    "avionics_f22": "2A3X5A",
    "avionics_f35": "2A3X5B",
    "heavy_avionics": "2A9X4",
    "propulsion": "2A6X1",
    "egress": "2A6X3",
    "fuels": "2A6X4",
    "hydraulics": "2A6X5",
    "electrical": "2A6X6",
    "ndi": "2A7X2",
    "structures": "2A7X3",
    "backshop": "2A0X1",
    "armament": "2W1X1",
    "munitions": "2W0X1",
    "age": "2A6X2",
}

CREW_CODES: tuple[str, ...] = (
    CODE["crew_a10"],
    CODE["crew_f15"],
    CODE["crew_f16"],
    CODE["crew_f22"],
    CODE["crew_f35"],
    CODE["crew_c130"],
    CODE["crew_c5"],
    CODE["crew_c17"],
    CODE["crew_awacs"],
    CODE["crew_h60"],
    CODE["crew_kc135"],
    CODE["crew_kc46"],
    CODE["crew_b52"],
    CODE["crew_b1"],
    CODE["crew_b2"],
)

FIGHTER_AVIONICS_CODES: tuple[str, ...] = (
    CODE["avionics_a10"],
    CODE["avionics_f15"],
    CODE["avionics_f16"],
    CODE["avionics_f22"],
    CODE["avionics_f35"],
)

DUTY_TITLES: dict[str, str] = {
    "EXPEDITER": "EXPEDITER",
    "PROSUPER": "PRO SUPER",
    "OPS": "OPS CHECK",
    "CLEAR": "7 LEVEL",
    CODE["propulsion"]: "PROPULSION",
    CODE["egress"]: "EGRESS",
    CODE["fuels"]: "FUELS",
    CODE["hydraulics"]: "HYDRAULICS",
    CODE["electrical"]: "E AND E",
    CODE["ndi"]: "NDI",
    CODE["structures"]: "STRUCTURES",
    CODE["backshop"]: "BACKSHOP",
    CODE["armament"]: "ARMAMENT",
    CODE["munitions"]: "MUNITIONS",
    CODE["age"]: "AGE",
    CODE["heavy_avionics"]: "HEAVY AV",
    CODE["avionics_a10"]: "AVIONICS",
    CODE["avionics_f15"]: "AVIONICS",
    CODE["avionics_f16"]: "AVIONICS",
    CODE["avionics_f22"]: "ADV AVION",
    CODE["avionics_f35"]: "ADV AVION",
}

for _crew_code in CREW_CODES:
    DUTY_TITLES[_crew_code] = "CREW CHIEF"


def duty_title(code: str) -> str:
    return DUTY_TITLES.get(code, code)
