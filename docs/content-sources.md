# AIRPOWER content sources

AIRPOWER is a training game. The debriefs are fictional. The right shop for a writeup is an authored training judgment, and every sortie is flagged `smeReview: required`. Nothing on screen is a technical order, a shop assignment from a unit, or permission to do maintenance.

The on-screen word for a shop that cannot start yet is BLOCKED. The depot program named Facilitate Other Maintenance is a parts-custody process. This game does not teach that process and does not use FOM as a label.

## Airframes

Inventory for the four cabinets follows:

Air and Space Forces Magazine, "2025 USAF and USSF Almanac: Equipment", 20 June 2025, total active inventory as of 30 September 2024.

https://www.airandspaceforces.com/article/2025-usaf-ussf-almanac-equipment/

Included:

- Fighters and attack: F-22A, F-35A, F-15C, F-15D, F-15E, F-15EX, F-16C, F-16D, A-10C
- Cargo: C-17A, C-5M, C-130J, C-130H
- Refuelers: KC-46A, KC-135R, KC-135T
- Bombers: B-52H, B-1B, B-2A

Left out of Stage 1:

- B-21. It is still in test and early production. This game does not invent maintenance content for it.
- VIP and operational-support airlift (C-12, C-21, C-32, C-37, C-40). They are not the cargo story.
- AFSOC, rescue, and weather C-130 variants. They sit in different communities.
- Helicopters and trainers.
- KC-10. The 2025 almanac no longer lists it. An older crew-chief training plan still mentions a KC-10 shred. That shred is not used here.

Tail numbers in the game (FF-160, EX-150, FL-220, CA-170, and the rest) are fictional.

## Specialties

Button names are short duty titles. The CRT shows the public specialty title when that shop is highlighted. Titles and dates below are from the title pages of the public Career Field Education and Training Plans on the Air Force e-publishing site, except where a note says the wording came from the catalog index.

| Code | Title used in the game | Document date |
| --- | --- | --- |
| 2A3X3E, 2A3X3L, 2A3X3M | Tactical Aircraft Maintenance (A-10, F-15, F-16) | 20 February 2026 |
| 2A3X7A, 2A3X7B | Tactical Aircraft Maintenance, 5th Generation (F-22, F-35) | Catalog index, 20 February 2026 |
| 2A3X4A, 2A3X4B, 2A3X4C | Fighter Aircraft Integrated Avionics (A-10, F-15, F-16) | 5 June 2024 |
| 2A3X5A, 2A3X5B | Advanced Fighter Aircraft Integrated Avionics (F-22, F-35) | Catalog index, 12 October 2026 |
| 2A5X1B, 2A5X1C, 2A5X1D | Airlift and Special Mission Aircraft Maintenance (C-130, C-5, C-17) | 23 January 2026 |
| 2A5X4A, 2A5X4C, 2A5X4D, 2A5X4E, 2A5X4F | Refuel/Bomber Aircraft Maintenance | 11 December 2020 |
| 2A6X1 | Aerospace Propulsion | 20 September 2024 |
| 2A6X3 | Aircrew Egress Systems | 26 April 2023 |
| 2A6X4 | Aircraft Fuel Systems | 10 April 2023 |
| 2A6X5 | Aircraft Hydraulic Systems | 31 January 2023 |
| 2A6X6 | Aircraft Electrical and Environmental Systems | 12 March 2024 |
| 2A7X2 | Nondestructive Inspection | 23 February 2024 |
| 2A7X3 | Aircraft Structural Maintenance | 13 March 2026 |
| 2A7X5 | Low Observable Aircraft Structural Maintenance | 19 July 2019 |
| 2A0X1 | Avionics Backshop Test Station and Components / Electronic Warfare Systems | 28 July 2022 |
| 2A9X4 | Heavy Aircraft Integrated Avionics | 30 November 2023 |
| 2W1X1 | Aircraft Armament Systems | 15 January 2026 |
| 2W0X1 | Munitions Systems | 22 October 2021 |

Source links live in `src/content/sources.ts`.

The board shows the shred for that mission design series. 2A3X7A and 2A3X5A are the F-22 crew chief and avionics. 2A3X7B and 2A3X5B are the F-35. 2A3X3E and 2A3X4A stay on the A-10. 2A3X3L and 2A3X4B stay on every F-15. 2A3X3M and 2A3X4C stay on every F-16. The 2A3X5 title string follows the public e-publishing catalog entry observed on 12 October 2026. If the PDF title page differs, change the string to the title page.

CFETP 2A5X1, dated 23 January 2026, names 2A5X1B for the C-130, 2A5X1C for the C-5, and 2A5X1D for the C-17. CFETP 2A5X4 names 2A5X4A for the KC-135, 2A5X4C for the KC-46, 2A5X4D for the B-52, 2A5X4E for the B-1, and 2A5X4F for the B-2.

2A9X4, dated 30 November 2023, supersedes the 20 June 2023 plans for 2A8X1/X2 and 2A9X1/X2/X3. Cargo, tanker, and bomber rosters use 2A9X4 as the heavy avionics choice. The training plan file name keeps a family X. That X is not shown on the board.

CFETP 2A7X3, dated 13 March 2026, states that Aircraft Structural Maintenance and Low Observable Aircraft Structural Maintenance (2A7X5) merged into 2A7X3 in May 2024. The 19 July 2019 LO plan is still posted. This game follows the later plan: coating work is 2A7X3, and 2A7X5 is not on a roster. The game does not describe a coating method.

2W1X1 is shown with the aircraft maintenance unit. 2W0X1 is shown with the munitions squadron. Cargo and tanker rosters do not include either code. 2W2 nuclear work is not in the game.

The board splits three organizations. The AMU is the crew assigned to the tail, and on fighters it also includes on-jet avionics and armament. Those people belong to the AMXS. The MXS is the specialist squadron. On a C-17, the public 437th Maintenance Squadron fact sheet lists structural maintenance, avionics, hydraulics, electrical and environmental, fuels, and NDI. It does not list egress. Egress, 2A6X3, works ejection seats and canopies, so it stays on fighters and bombers and stays off cargo and tankers. Heavy avionics is an MXS shop on those aircraft. This follows that public C-17 split as training fiction. It is not a claim about every wing's org chart, and it is flagged for maintainer review.

DAFI 21-101, Aircraft and Equipment Maintenance Management, 16 January 2020, incorporating Change 1 on 20 December 2023, is the public maintenance-management publication. The game does not quote it and does not claim to implement it. The player is a 3-level with a job, not an expediter.

## What the writeups leave out

No steps, tools, torque, fault codes, wiring, weapon loading or clearing, nuclear content, battle damage, or low-observable methods. A training shape is a fictional delivery problem, not a loading task.
