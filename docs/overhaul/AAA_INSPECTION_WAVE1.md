# AAA Inspection of AIRPOWER - Wave 1

## Progression

The progression in AIRPOWER is primarily managed through a series of scenes that guide the player through different phases of the game. The scenes `SortieScene.ts`, `FlightScene.ts`, and `DebriefScene.ts` are integral to this progression. The `SortieScene.ts` acts as the starting point where the player selects a sortie type and airframe. Afterward, the `FlightScene.ts` is where the actual gameplay happens, and finally, the `DebriefScene.ts` provides feedback on the player's performance.

## UI

The user interface in AIRPOWER is designed to be intuitive and responsive. The `WelcomeScene.ts` serves as the initial entry point, where the player can choose to start a new game or load a saved one. The `LaunchScene.ts` is another critical UI component, allowing the player to configure their sortie settings before entering the `FlightScene.ts`.

## Playability

Playability is ensured by the game logic encapsulated within `src/rules/*.ts` and the content managed in `src/content/airframes.ts`. The `isAirframePlayable` function in `docs/airpower-product-locks.md` is used to determine if a particular airframe is available to the player based on their current progress or product unlocks. This ensures a balanced and engaging gameplay experience.

## Game Logic

The game logic is primarily implemented in the `src/rules/*.ts` files. These files define the rules and mechanics that govern the gameplay, including combat algorithms, mission objectives, and resource management. The specific rules governing airframe selection, mission parameters, and mission outcomes are detailed within these files.

## Performance

Performance is a critical aspect of AIRPOWER, especially considering the resource-intensive nature of flight simulations. The game's performance is optimized through efficient scene transitions, optimized rendering, and efficient use of resources. The audio files in `src/audio/*` are also optimized to enhance the gaming experience without causing performance bottlenecks.

## Content/SME

The content of AIRPOWER, including airframes and mission scenarios, is managed in `src/content/airframes.ts`. This file contains detailed information about each airframe, including its specifications, performance characteristics, and unlock conditions. The game's content is regularly updated and refined based on feedback and insights from Subject Matter Experts (SMEs) in aviation and game design.

## Recommended DAG

The recommended Directed Acyclic Graph (DAG) for the AIRPOWER project is as follows:

1. **WelcomeScene.ts** - Entry point for the game.
2. **LaunchScene.ts** - Configuration and setup for the sortie.
3. **SortieScene.ts** - Airframe selection and mission briefing.
4. **FlightScene.ts** - Main gameplay.
5. **DebriefScene.ts** - Feedback and performance analysis.

This DAG ensures a logical flow through the game, with clear transitions between different phases of the gameplay experience.