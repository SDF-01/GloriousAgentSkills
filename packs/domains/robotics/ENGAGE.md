# Robotics domain (Adafruit, Arduino, Raspberry Pi, general)

Use when building robots, embedded controllers, sensor/actuator loops, or board bring-up on Arduino, Adafruit/CircuitPython, or Raspberry Pi.

## When to open this first

User mentions robot, robotics, Arduino, Adafruit, CircuitPython, Feather, Metro, Raspberry Pi, GPIO, I2C, SPI, PWM, servo, stepper, motor driver, PID, IMU, LiDAR, SLAM, or ROS.

## Load order

1. This file.
2. Board track (**one**): `arduino`, `adafruit`, or `raspberry-pi`.
3. Cross-cutting: `robotics-general` for architecture; then `robotics-sensors-buses`, `robotics-actuators`, `robotics-control-pid` as needed.
4. For path planning / filters / estimation, also open `packs/domains/algorithms/ENGAGE.md` (`graph-pathfinding`, `state-estimation`).
5. For host-side performance code, open `packs/domains/coding/ENGAGE.md`.
6. For camera models, detection, or training a vision encoder, open `packs/domains/computer-vision/ENGAGE.md`.

## Skills in this domain

| Skill | Use when |
|---|---|
| `robotics-general` | System architecture, safety, control loop structure |
| `arduino` | Arduino IDE / AVR / SAMD sketches, Wiring API |
| `adafruit` | Adafruit boards, CircuitPython, Blinka, Adafruit libraries |
| `raspberry-pi` | Pi OS, GPIO, camera, hats, Python/C on Linux |
| `robotics-control-pid` | PID / cascaded loops |
| `robotics-sensors-buses` | I2C / SPI / UART / GPIO sensors |
| `robotics-actuators` | Servos, DC, steppers, ESCs |

## Safety

- Never claim a motion is safe without limits (current, travel, E-stop, soft stops).
- Do not invent pin maps; use the board docs the user named.
- Do not invent child-safety or regulatory numbers.
