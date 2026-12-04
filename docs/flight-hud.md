# Flight HUD

The sortie HUD is a viewport overlay. It does not use the 480x270 pixel font. Instruments are drawn in a 1920x1080 design space and scaled to the window. Radar and the weapon panel stay in the lower corners. The center cluster does not stretch on an ultrawide window.

IBM Plex Mono is the HUD face. The license is `public/fonts/OFL.txt`.

## Live sortie data

These values come from `stepFlight` and are only converted in `toHudSnapshot`:

- Attitude, heading, and the flight-path marker
- Equivalent airspeed in knots, Mach, and altitude in feet
- Throttle and the afterburner detent
- Gun rounds, missiles on the rails, flares, and damage
- Lock state for the selected target
- Radar contacts inside the radar range, including VIPER 2
- Stall, low altitude, inbound missile, and critical damage

A dev preview at `?hud=preview` cycles forced layouts. That module is not used by the sortie.
