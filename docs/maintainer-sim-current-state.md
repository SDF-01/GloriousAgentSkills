# Maintainer Sim: Current State Answers

Training game. Fictional writeups. Not a technical order. Not for live maintenance.

This note answers the Mission Generation Orientation brief with the state of the game in this repository on 22 October 2026. The brief pages provided for review are marked UNCLASSIFIED, Version 1.2, 21 October 2026, Senior Leader Working Draft. This note repeats that handling mark. It does not assign a new classification.

Answers come from the playable browser game, its content catalog, and the separate local RED FLAG trainer. Items that need a named person or playtest results are marked **Open**. Those names and findings are not in the repository, so they are not filled in here.

## Playable build

The browser game that runs today is the F-15EX slice. Owner decision 2026-12-02: the F-15EX is the first playable jet. That supersedes the earlier F-22-first lock in `docs/airpower-product-locks.md`.

- Only the F-15EX can be selected. The other six picker aircraft stay visible and locked.
- A new session does not open a team introduction and does not start a practice job. Title, base, F-15EX, teaser flight, then the hangar.
- After the job card, two reading checks ask for the symbol and the finding. Closing the card does not answer them.
- The roster is a card in the hangar menu. RED FLAG is still a separate local trainer, not a browser quiz.

SME review of content accuracy is still open. It is not a ship blocker for this slice. Where a later section still says seven jets are playable, that a practice job opens the session, that the F-22 is the first vertical slice, or that the browser has no reading checks, this section is the one that matches the code and the 2026-12-02 lock.

Each numbered section has the flow the current build actually runs. A navy box is in the game. A gold box happens only on some jobs, or covers only part of the brief. A gray box is not built or is not on screen. A cream box is still open. A green box is an end state the player reaches. A dashed arrow is a path the brief describes that this build does not operate.

## Snapshot

| Brief field | Current answer |
| --- | --- |
| Prototype | AIRPOWER: Flightline to Frontline. The on-screen product is Maintainer Sim. The repository also calls the browser game RED X. |
| Repository | This project folder, `PACAF Culture`. |
| Primary audience | A new Airman with no maintenance background. The welcome screen says no experience is needed. |
| Initial location | Kadena and JBER are both selectable. Owner decision 2026-12-02: the F-15EX is the first playable jet. JBER's jets stay visible and locked. |
| Version / status | The brief calls this 1.0, Initial Prototype. The player does not see a version number. The package file still says `0.0.0`, which is a placeholder, not the prototype version. |

Portfolio title from the brief: The Family Business / Wargaming. Maintainer Sim is the game used to deliver the experience.

## 1. Problem and condition

A new maintainer has a specialty and still has to learn the larger team that produces an aircraft. The game puts the player in that seat.

The player reads a fictional discrepancy, finds the area on the aircraft, chooses a related check, and calls the teammates who can move the job. The team includes the maintenance operations center, the production superintendent, aerospace ground equipment, the owning specialty, an operational check, and, on a Red X, a 7-level reviewer.

The browser game does not teach a live repair. Banners on the cabinet say: "Training game. Fictional writeups. Not a technical order. Not for live maintenance."

Actual flow:

```mermaid
flowchart TD
  seat["New maintainer<br/>Has a specialty and is learning the larger team<br/>In the game"]:::play
  disc["Fictional discrepancy<br/>Not a live repair<br/>In the game"]:::play
  area["Find the area on the aircraft<br/>In the game"]:::play
  check["Choose the related check<br/>In the game"]:::play
  team["Call the teammates who move the job<br/>MOC, pro super, AGE, specialty, ops, and a 7-level on a Red X<br/>In the game"]:::play
  banner["Cabinet banner<br/>Training game. Not a technical order. Not for live maintenance.<br/>End"]:::end
  seat --> disc --> area --> check --> team --> banner
```

## 2. Prototype purpose and learning outcomes

Purpose in the current build: help a new player see that one aircraft comes from several specialties working in order, and that finishing the maintenance job is what makes the aircraft ready.

| Learning outcome | What the game does now |
| --- | --- |
| Section interaction | The player has to call the desk, equipment team, or specialty that matches the current step. A wrong call explains that teammate's job and stays on the same step. Shops can depend on one another, and some steps can be done in either order. |
| A part in the mission | Each job has a learning objective. The after-action screen shows that objective and the team's task order. Hints and a glossary explain roles in plain language. Specialty codes are secondary. |
| Generated airpower | Finishing the chain completes the job and opens the after-action review. The playable jet is the F-15EX: a teaser flight, then hangar work, then another flight after release. Flight points never change the maintenance score. |

Central message from the brief: the aircraft, not the individual shop, is the shared product. The game teaches this through the chain and the recap. It does not print that sentence on screen.

The brief's learning chain is the design intent. The diagram below is the same chain mapped to what the player can do now.

Actual flow:

```mermaid
flowchart TD
  disc["1. Discrepancy<br/>Random fictional writeup for the aircraft the player picked<br/>In the game"]:::play
  problem["2. Understand the problem<br/>Job card, aircraft area, and matching check<br/>In the game"]:::play
  who["3. Understand who contributes<br/>Call the teammate whose job matches this step<br/>In the game"]:::play
  wrong["Wrong call<br/>Explains that teammate and stays on this step<br/>In the game"]:::partial
  depend["4. Understand the interdependencies<br/>Later work waits. Some specialties can go in either order.<br/>In the game"]:::play
  gen["5. Generate the aircraft<br/>The job completes and the after-action review opens<br/>Partial"]:::partial
  mission["6. Connect aircraft to mission<br/>Optional flight after a completed F-22 job only<br/>Partial"]:::partial
  noflight["Other aircraft<br/>No mission flight after the job<br/>In the game"]:::play
  role["7. Understand my role<br/>Recap shows the objective and the task order<br/>End"]:::end
  sentence["Shared-product sentence<br/>Not printed on screen<br/>Not on screen"]:::gap
  disc --> problem --> who
  who -->|Call matches| depend
  who -->|Call does not match| wrong
  wrong -->|Retry, no penalty| who
  depend --> gen
  gen -->|F-22, not practice| mission
  gen -->|Every other aircraft| noflight
  gen --> role --> sentence
```

There is no separate mission briefing after the aircraft is generated. Flight points never change the maintenance score.

## 3. Users and scope

The brief names new 3-level aircraft maintenance Airmen, with no fixed cohort, and lists 18 MXG and 718 AMXS as the initial participating organizations. The software does not check organization, rank, or cohort. Anyone who can open the browser game can play. Those unit names are a participation plan in the brief, not a rule in the game.

Two products sit in this repository:

- **Maintainer Sim (browser).** The game a player sees. No account, no name, and no network call. High scores stay in that browser.
- **RED FLAG (local Python trainer).** A separate practice tool for the same fictional jobs. It is not the browser game, and it is not wired into the cabinet.

Actual flow:

```mermaid
flowchart TD
  open["Person opens the browser<br/>No organization, rank, or cohort check<br/>In the game"]:::play
  sim["Maintainer Sim<br/>No account, no name, and no network call<br/>In the game"]:::play
  flag["RED FLAG<br/>Separate local trainer, not wired to the cabinet<br/>Separate tool"]:::gap
  units["18 MXG and 718 AMXS<br/>Named in the brief as the initial organizations<br/>Not a rule in the game"]:::gap
  open --> sim
  flag
  units -.->|Not checked| sim
```

## 4. Prototype design

Intended chain from the brief:

MOC, then a check that matches the writeup, then pro super dispatch, then required ground equipment, then the owning specialty, then an operational check, then 7-level clearance when the symbol is a Red X, then the aircraft is generated.

That chain is the default shape of a job. Real jobs vary:

- Every catalog job starts by logging the discrepancy with MOC.
- The player reads the symbol and finding by opening the job card. The player then picks the aircraft area and the matching check.
- Pro super dispatch is on most jobs. One template, the missing training-shape job, does not call pro super.
- AGE appears only when the job needs a stand, a power unit, or an air cart.
- Owning specialties come from that aircraft's roster. On the F-22 and F-35, the crew chief covers hydraulic and electrical/cabin tasks because those shops are not separate on that roster.
- A Red X ends with an operational check and then a 7-level clear. A Red Dash ends at the operational check.
- Some jobs let two specialties work in either order after the shared gate.
- The job always can be finished. The browser does not hang the sortie.

Actual flow:

```mermaid
flowchart TD
  disc["Discrepancy<br/>In the game"]:::play
  moc["MOC logs the discrepancy<br/>Every catalog job<br/>In the game"]:::play
  read["Player matches the writeup<br/>Job card, then area and check<br/>In the game"]:::play
  pro{"Pro super on this job?"}
  equip["AGE, when the job needs it<br/>Stand, power unit, or air cart<br/>Some jobs"]:::partial
  shop["Owning specialty<br/>Roster order. On F-22 and F-35 the crew chief covers hydraulics and electrical.<br/>In the game"]:::play
  ops["Operational check<br/>In the game"]:::play
  symbol{"Red X?"}
  seven["7-level clears the Red X<br/>Some jobs"]:::partial
  aar["After-action review<br/>The browser does not hang the sortie<br/>End"]:::end
  disc --> moc --> read --> pro
  pro -->|Most jobs| equip
  pro -->|Skips dispatch| shop
  equip --> shop
  shop --> ops --> symbol
  symbol -->|Yes| seven --> aar
  symbol -->|Red Dash| aar
```

### Component status

| Component | Brief status | Current state |
| --- | --- | --- |
| Fictional discrepancies | Existing / expanding | In the game. The picker still lists seven aircraft. Only the F-15EX can be selected. Every job is flagged `smeReview: required`. |
| Maintenance call sequence | Existing | In the game, with the variations above. |
| Aircraft generation | Existing | Job completion leads to the after-action review. There is no separate "aircraft generated" screen. |
| Strike system | Existing | Removed from the browser. Still present in RED FLAG: three incorrect decisions hang the sortie. Product lock: Unreal v1 keeps free retries. |
| Aircraft / scenario unlocks | Developing | Not a progression ladder. Both bases can be highlighted. Only the F-15EX is playable. Other picker jets are locked silhouettes. |
| Kadena environment | Active | Playable. F-15EX (28), KC-135R (24), C-130J (28), UH-60 (24). |
| JBER environment | Visible / locked | Playable. F-22A (28), C-17A (28), AWACS/E-3B (28). It is not locked. |
| After-action review | Existing | In the game, after every completed job. Optional thin mission-connect follows for some airframes and never changes maintenance points. |
| Built-in feedback button | New requirement | Hangar menu stub saves local `jobId` + note (no PII). Unreal must ship full routing fields. |
| SME validation | Required | Required on every job. Export: `docs/aura-handoff/sme-review.csv`. No named review record yet. |

### What a player can fly today

| Base | Aircraft | Playable |
| --- | --- | --- |
| Kadena | F-15EX Eagle II | Yes. Teaser, hangar jobs, then another flight after release. |
| Kadena | KC-135R, C-130J, UH-60 | Shown on the picker. Locked. |
| JBER | F-22A, C-17A, AWACS | Shown on the picker. Locked. |

The title map also shows Elmendorf, Misawa, Yokota, and Okinawa. Those labels are not selectable bases. Elmendorf is the picture label associated with the JBER card. Misawa and Yokota are not locations the player can enter.

Catalog aircraft that are built and kept out of the picker: F-16C, F-16D, F-15C, F-15D, F-15E, F-35A, A-10C, C-130H, C-5M, KC-135T, KC-46A, B-52H, B-1B, B-2A.

Product locks and Aura Paper2D pack: `docs/airpower-product-locks.md`, `docs/aura-handoff/`.

Human-centered bay study (journey, MX ops comparison, Master Asset Map Paper2D blueprint): `docs/hcd/`.

Tail numbers in the game are fictional. Job ownership is an authored training judgment, not a unit shop assignment. Public sources for inventory and specialty titles are listed in `docs/content-sources.md`.

## 5. Design requirements and out of scope

| Requirement | Current state |
| --- | --- |
| Stay on orientation and mission understanding | Met in the browser copy, hints, glossary, and after-action review. |
| Require SME validation and authored training judgments | The flag is on every job. Completion of that review is **Open**. It is not a ship blocker for the F-15EX. |
| Do not represent the game as a TO, CFETP, certification, or replacement for qualified instruction | Met. The cabinet banner says this on the menu and play screens. |
| Do not teach live technical repair procedures | Met in content rules. Jobs omit steps, tools, torque, fault codes, wiring, weapon loading, and coating methods. |
| Use varied discrepancies | Met inside the current library. See the do-out on expansion. |
| Make user feedback easy to provide | Partial. Local hangar-menu stub exists. Routing and Unreal UI remain required. |
| Revalidate content changes through SMEs | Process is **Open**. SME CSV is ready; no named reviewer signatures yet. |
| Support future aircraft, scenario, and location expansion | Catalog holds more MDS than the picker. The picker shows seven. Only the F-15EX is playable until `isAirframePlayable` is widened. |

Out of scope, and still out of the browser game:

- Live technical repair instruction.
- Replacement for a TO, CFETP, or qualified instruction.
- The brief also says not to unlock unvalidated aircraft, scenarios, or locations. JBER is selectable. Its jets stay locked. SME review of content accuracy is open on the F-15EX jobs as well, and that review is not a ship blocker.

Actual flow:

```mermaid
flowchart TD
  bound["Design boundary<br/>In the game"]:::play
  met["Kept in the browser<br/>Orientation copy, training banner, no live repair steps, varied fictional jobs<br/>In the game"]:::play
  unmet["Not in the browser<br/>Feedback button, recorded SME sign-off, recorded revalidation<br/>Not built"]:::gap
  scope["Kept out of the browser<br/>Live repair instruction, and replacement for a TO, CFETP, or qualified instruction<br/>End"]:::end
  jber["JBER is selectable now<br/>Its review flag is still required<br/>Open"]:::open
  bound --> met
  bound --> unmet --> jber
  bound --> scope
```

## 6. User experience and ownership

Player path in the browser:

1. Title screen.
2. Select Kadena or JBER. The playable aircraft is at Kadena.
3. Select the F-15EX. Other jets on the card row are locked.
4. Fly the short teaser. There is no team introduction and no practice job before it.
5. Recover into the hangar. Open the job card and answer the two reading checks (symbol, then finding). Pick the area, choose the check, and call a teammate.
6. Finish the job. Points are added only for completed work.
7. After-action review, then another hangar writeup. A released F-15EX can fly again. Flight points never change maintenance points.

Actual flow:

```mermaid
flowchart TD
  title["Title screen<br/>In the game"]:::play
  welcome["Welcome<br/>In the game"]:::play
  practice["C-17 practice job<br/>Score is not submitted<br/>Some jobs"]:::partial
  base["Kadena or JBER<br/>Neither base is locked<br/>In the game"]:::play
  jet["Stationed aircraft<br/>No unlock step<br/>In the game"]:::play
  job["Random writeup<br/>Read, choose, and call teammates<br/>In the game"]:::play
  wrong["Wrong call<br/>Explain and retry. Points only go up.<br/>In the game"]:::partial
  aar["After-action review<br/>End"]:::end
  nxt["Another aircraft, another job, replay, or three initials<br/>In the game"]:::play
  intro["Replay the introduction<br/>In the game"]:::play
  fly["Optional F-22 flight<br/>Does not change maintenance points<br/>Partial"]:::partial
  stay["Stay in the hangar<br/>In the game"]:::play
  title --> welcome
  welcome -->|Practice| practice
  welcome -->|Pick an aircraft| base --> jet --> job
  job -->|Call does not match| wrong -->|Same step| job
  job -->|Chain complete| aar
  practice --> aar
  aar --> nxt
  aar --> intro
  aar -->|Completed F-22, not practice| fly
  aar -->|Any finished job| stay
```

Wrong calls do not remove points, do not add a strike, and do not end the job. Hints may name the answer. Hints, retries, and speed do not change the score. Each support task awards 1,000 points, the final task awards 5,000, and finishing the job adds 10,000.

Ownership named in the brief: one MXG ProJo, two supporting ProJos, and a separate Maintainer Sim Prototype Lead. Maintenance SMEs hold the content gate before broader testing. **The names are Open.** They are not in the repository.

Actual ownership flow:

```mermaid
flowchart TD
  lead["Prototype Lead<br/>No name in the repository<br/>Open"]:::open
  projo["One MXG ProJo and two supporting ProJos<br/>No names in the repository<br/>Open"]:::open
  dev["Browser build and automated tests<br/>In the game"]:::play
  sme["Maintenance SMEs<br/>Review is required. The team is not named.<br/>Open"]:::open
  airmen["Airmen play the browser game<br/>In the game"]:::play
  feed["Built-in feedback<br/>Not built"]:::gap
  lead --> projo --> dev
  sme -.->|Gate is not recorded| dev
  airmen --> feed
```

## 7. Implementation, test, and learning

Build path the software can support today: content is authored in the catalog, checked by automated tests, and played in the browser. SME validation, a release decision, user playtest notes, and SME revalidation are outside the software. There is no fixed cohort in the game.

Test hypothesis from the brief: if maintainers work through realistic, simplified discrepancies and interact with the broader maintenance team, they will better understand how sections interact, how their work contributes, and how maintenance generates airpower.

That hypothesis is not measured yet. The repository has no playtest log, confusion log, or questionnaire results. Answers below say what the software can show, and where a person still has to decide.

Actual flow:

```mermaid
flowchart TD
  author["Author the fictional job<br/>In the repository"]:::play
  tests["Automated tests<br/>In the repository"]:::play
  user["Airman plays the browser game<br/>In the game"]:::play
  sme["SME validation<br/>Open"]:::open
  rel["Release decision<br/>Open"]:::open
  fb["Stored user feedback<br/>Not built"]:::gap
  refine["Edit the job<br/>Possible in the catalog. No review record.<br/>Partial"]:::partial
  reval["SME revalidation<br/>Open"]:::open
  again["Rerelease<br/>Open"]:::open
  author --> tests --> user
  author -.-> sme -.-> rel
  user -.-> fb -.-> refine -.-> reval -.-> again
```

| Brief question | Current answer |
| --- | --- |
| Are scenarios understandable and maintenance relationships accurate? | **Open.** Relationships are authored and flagged for SME review. No completed review is recorded. |
| Where do users encounter confusion? | **Open.** No user reports are stored. The game explains a wrong call in the moment and does not save that moment. |
| Are game mechanics intuitive? | **Open** as a user finding. The mechanics themselves are: read the card, tap the aircraft area, pick a check, pick a teammate, watch the action, then read the recap. |
| Does progression support continued engagement? | There is no difficulty ramp and no unlock track. A player can keep drawing random jobs, replay, or change aircraft. Whether that holds attention is **Open**. |
| Which scenarios need refinement? | **Open.** All 517 catalog jobs still require SME review. None are marked accepted or rejected. |
| What additional aircraft or content should be developed? | **Open** as a leadership choice. Fourteen catalog MDS stay hidden from the AIRPOWER seven picker until SME-validated. |
| What must change before broader expansion? | See the list at the end of this note. |

## 8. Measurement

The brief says version 1 does not add a formal post-game questionnaire. That is still true.

Evidence the game can produce today:

- Immediate explanation when a choice does not match the step.
- An after-action review with the learning objective and the task order the team used.
- A local leaderboard of three initials, mission design, score, and a learning-score marker. Older arcade scores, if any remain in that browser, are marked separately. The two formulas are not comparable.
- No account, no personal name, and no network submission.

Evidence the brief also wants, and the game does not yet produce:

- A built-in feedback button.
- A route from Airman to prototype lead to SME or developer.
- SME findings stored with the content.
- A record of recurring confusion or of which jobs players finish.

Feedback path from the brief (Airman submits feedback, prototype lead receives it, prototype lead triages it, SME or developer changes it, SME revalidates it, then release) is **not built**.

Actual flow:

```mermaid
flowchart TD
  wrong["Wrong choice explained on screen<br/>Not saved<br/>In the game"]:::play
  aar["After-action review<br/>Objective and task order<br/>In the game"]:::play
  score["Three initials, mission design, and score<br/>Saved only in that browser<br/>End"]:::end
  button["Feedback button<br/>Not built"]:::gap
  route["Route to the prototype lead, then an SME or developer<br/>Not built"]:::gap
  findings["SME findings stored with the job<br/>Not built"]:::gap
  record["Record of confusion or of which jobs players finish<br/>Not built"]:::gap
  wrong --> aar --> score
  button --> route --> findings
  record --> findings
```

## 9. Risks and the current design response

| Risk from the brief | What the game does now | What is still open |
| --- | --- | --- |
| Training fiction read as a real procedure | Cabinet banner on the play screens. | Keep the banner on every future screen. |
| Incorrect maintenance relationships | Every job requires SME review. Roster rules keep shops off aircraft that do not have them. | The review itself. |
| Game teaches the wrong sequence | Sequence is data, and tests check that each job can be completed in a valid order. | SME acceptance of those sequences. |
| Game becomes technical training | Content checks reject procedural language such as torque, wiring, fault codes, and weapon-loading terms. | Review of new jobs against that boundary. |
| Expansion outruns content quality | Checklist seven are in the picker; SME gate still open. | JBER is already open while its review flag is still required. Non-picker MDS stay authored and unseen. |
| User problems go unseen | Wrong-choice text is shown once and not saved. | The feedback button and a place for someone to read it. |

Decision frame from the brief, applied to this build:

- Sustain: Kadena play, the maintenance chain, fictional discrepancies, the after-action review, and the training boundary.
- Adapt: strike behavior already differs from the brief. Unlocks, feedback, and difficulty are not defined in play.
- Scale: do not add picker aircraft or locations until the SME gate for that content is actually closed.
- Stop: do not treat the browser as hung-sortie arcade scoring. That rule lives only in RED FLAG.

Actual flow:

```mermaid
flowchart TD
  now["Current build<br/>In the game"]:::play
  sustain["Sustain<br/>Kadena play, the maintenance chain, fictional jobs, the recap, and the training banner<br/>End"]:::end
  adapt["Adapt<br/>Strikes already differ. Unlocks, feedback, and difficulty are not in play.<br/>Partial"]:::partial
  scale["Scale<br/>Do not add picker aircraft until that content's SME gate is closed<br/>Open"]:::open
  stop["Stop<br/>Hung-sortie scoring belongs to RED FLAG, not the browser<br/>Not on screen"]:::gap
  now --> sustain
  now --> adapt
  now --> scale
  now --> stop
```

## 10. Do-outs

| Do-out | Answer |
| --- | --- |
| Identify the final Prototype Lead | **Open.** No name is recorded in the project. |
| Identify three ProJos by name | **Open.** The brief's structure is one MXG ProJo and two supporting ProJos. Names are not recorded. |
| Establish the SME review team | **Open.** The game requires review. It does not name the team. |
| Define built-in feedback fields and routing | **Open.** No fields, button, inbox, or route exist. A safe shape, if built later, is a short note plus the job id, with no personal name, sent only to the prototype team. |
| Define aircraft and scenario unlock logic | **Not defined as progression.** Owner decision 2026-12-02: the F-15EX is the first playable jet. Other picker aircraft stay visible and locked. A later hangar writeup is dealt from that jet's jobs. |
| Define progression and difficulty logic | **Not a player ramp.** Each job has a difficulty of 1, 2, or 3 from how many steps block the ending. In the current catalog, jobs land on 2 or 3. Difficulty 1 is unused. The three marks on an aircraft card describe the single hand-authored job for that jet, not the random writeup the player receives. |
| Expand the randomized discrepancy library | The library is 31 shared templates, stamped onto each aircraft's roster, plus one hand-authored job per mission design. Cargo-only jobs stay on cargo aircraft. Shops that are not on a roster are skipped or, for F-22 and F-35 hydraulics and electrical work, given to the crew chief. Expansion is still a content task. |
| Determine which Kadena aircraft and scenarios are available first | Owner decision 2026-12-02: the F-15EX is first. The other Kadena picker jets stay locked. |
| Complete and validate JBER content before unlocking | JBER can be selected. Its jets stay visible and locked. The F-22 is not the first playable. SME review of content accuracy remains open and is not a ship blocker for the F-15EX. |
| Determine whether strike mechanics need adjustment after testing | The browser has already left the brief's strike rule. An incorrect decision explains itself and invites another try. Three strikes do not hang the sortie, because strikes are not counted. RED FLAG still hangs a local session at three strikes and can rank the result gold, silver, bronze, or hung. No playtest in the repository says which rule teaches better. |
| Continue SME review of authored scenario content | Still required for every catalog job and for the introduction. Nothing in the repository marks a job as review-complete. |

Actual flow for the open gates:

```mermaid
flowchart TD
  now["Current build<br/>In the game"]:::play
  names["Name the Prototype Lead, three ProJos, and the SME team<br/>Open"]:::open
  jber["JBER jets stay locked<br/>F-15EX is the first playable, 2026-12-02<br/>In the game"]:::play
  strikes["Decide free retries or a return to strikes<br/>The browser already uses free retries<br/>Open"]:::open
  prog["Define unlock and difficulty if progression remains a goal<br/>Neither is a player system today<br/>Open"]:::open
  feed["Add a feedback path before a wider group plays<br/>Not built"]:::gap
  gate["Keep unreviewed aircraft out of the picker<br/>Non-picker MDS stay hidden<br/>Partial"]:::partial
  now --> names --> jber --> strikes --> prog --> feed --> gate
```

## 11. Current prototype design

Chain the player walks in a full Red X job that needs equipment:

Discrepancy, then MOC logs it, then the player matches the area and the check, then pro super dispatches, then AGE delivers equipment, then the owning specialty works, then the operational check, then the 7-level clears the Red X, then the after-action review.

Shorter jobs drop dispatch, drop AGE, stop before the 7-level when the symbol is a Red Dash, or allow two specialties to work in either order.

The browser never ends in a hung sortie. RED FLAG can.

Actual flow:

```mermaid
flowchart TD
  full["Full Red X job that needs equipment<br/>Discrepancy, MOC, match, pro super, AGE, specialty, ops, 7-level<br/>In the game"]:::play
  short["Shorter job<br/>May drop dispatch, drop AGE, stop before the 7-level, or allow either order<br/>Some jobs"]:::partial
  aar["Browser after-action review<br/>End"]:::end
  hung["Hung sortie<br/>RED FLAG only, after three strikes<br/>Separate tool"]:::gap
  full --> aar
  short --> aar
  aar -.->|Not the browser end| hung
```

## Strike rule, stated once

The 21 October brief says version 1 keeps the strike mechanic: an incorrect decision produces a strike, and three strikes hang the sortie.

The browser players open does not do that. Points only go up, and a job ends when the chain is complete.

The local RED FLAG trainer still uses three strikes and a hung sortie. It is a separate tool. It should not be described as the Maintainer Sim cabinet.

Actual flow:

```mermaid
flowchart TD
  wrong["Wrong decision<br/>In the game"]:::play
  browser["Browser<br/>Explain the miss and stay on the step. Points only go up.<br/>End"]:::end
  flag["RED FLAG<br/>Add a strike<br/>Separate tool"]:::gap
  hung["Three strikes<br/>Hung sortie, then gold, silver, bronze, or hung<br/>Separate tool"]:::gap
  clear["Fewer than three strikes and the job clears<br/>Separate tool"]:::gap
  wrong --> browser
  wrong --> flag
  flag -->|Third strike| hung
  flag -->|Still under three| clear
```

## Before broader expansion

These are the gaps between this build and the brief. They are not a guess at new features.

1. Name the Prototype Lead and the three ProJos.
2. Name the SME review team and record which jobs they accept.
3. SME review of content accuracy is open. It is not a ship blocker. JBER jets stay visible and locked while the F-15EX is the first playable.
4. Decide whether the browser stays on free retries or returns to strikes. Say so in the brief so version 1 matches the game.
5. Define unlock and difficulty if progression is still a goal. The current game has neither as a player system.
6. Add the feedback path before a wider group plays, or the brief's "user problems go unseen" risk stays open.
7. Keep new aircraft out of the picker until their jobs pass the same SME gate.

## Nov 8 2026 production brief inventory

Against `Mackey Upgrades/AIRPOWER_AI_Collaborator_Brief_v1.md` and the Overview one-pager:

| Beat | Status |
| --- | --- |
| Seven-aircraft picker | Implemented |
| Free retries / learning-v1 scoring | Implemented |
| No MOC; Expediter radio hub | Implemented (browser graph); RED FLAG still older MOC wording until separately refreshed |
| Pro Super exceptional release gate | Implemented as end-of-job release node |
| Persistent aircraft state (radar/tire/release) | F-22 tutorial state remains in the catalog. The playable session is the F-15EX. |
| F-22 radar → tire → ER → fly vertical slice | Authored in the catalog. Not the first playable. Superseded as the ship slice on 2026-12-02. |
| Layered BayStage / airpower art wired | Implemented with sprite fallbacks until packs land |
| Flight gated on ER; radar prep payoff copy | F-15EX teaser flies first; a later flight waits on exceptional release. |
| F-15EX first playable | Locked 2026-12-02. In the browser. |
| F-15EX 72-ID discrepancy library | Candidate IDs are not SME-confirmed. That accuracy review is open and is not a ship blocker. |
| Full 8-dir character cycles | Missing (external art) |

## Source of these answers

- Brief: the Mission Generation Orientation pages supplied on 22 October 2026.
- Production locks (Nov 8 2026): `Mackey Upgrades/` + `docs/airpower-product-locks.md`.
- Playable flow, bases, scoring, and banners: the browser game under `src/game` and `src/content`.
- Job counts: picker seven totals 188 jobs (see `docs/aura-handoff/logic-contract.json`). Full catalog remains larger and includes non-picker MDS.
- Content boundary and citations: `docs/content-sources.md` and `docs/handoff.md`.
- Aura Unreal 2D pack: `docs/aura-handoff/` (includes `bay-stage-contract.json`).
- HCD hangar study: `docs/hcd/`.
- Product locks: `docs/airpower-product-locks.md`.
- RED FLAG strikes: `src/redflag/scoring.py` and `src/redflag/session.py`.
