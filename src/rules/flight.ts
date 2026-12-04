export type FlightVec = { x: number; y: number; z: number };

export type FlightQuat = { x: number; y: number; z: number; w: number };

export type ContactTeam = "hostile" | "friendly";

export type FlightContact = {
  id: string;
  label: string;
  team: ContactTeam;
  position: FlightVec;
  velocity: FlightVec;
  radius: number;
  health: number;
  /** Starting health for HUD bars. */
  maxHealth: number;
  alive: boolean;
};

export type RoundKind = "gun" | "missile" | "inbound" | "flare";

export type FlightRound = {
  id: number;
  kind: RoundKind;
  team: ContactTeam;
  position: FlightVec;
  velocity: FlightVec;
  age: number;
  guide: boolean;
  /** Visual store for friendly missiles (AIM fiction). */
  store?: "aim9x" | "aim120";
};

export type LockState = "none" | "detected" | "selected" | "acquiring" | "locked";

export type FlightFail = "collision" | "timeout" | "missed" | "terrain" | "water" | "damage";

export type FlightPhase = "flying" | "cleared" | "failed";

export type FlightWeapon = "gun" | "missile";

export type FlightStick = {
  pitch: number;
  bank: number;
  /** -1 is idle, 0 is military, 1 is afterburner. */
  throttle?: number;
  fireGun?: boolean;
  fireMissile?: boolean;
  flare?: boolean;
};

export type FlightWarnings = {
  stall: boolean;
  lowAltitude: boolean;
  missile: boolean;
  critical: boolean;
};

export type FlightState = {
  phase: FlightPhase;
  position: FlightVec;
  velocity: FlightVec;
  aim: FlightQuat;
  pitchRate: number;
  rollRate: number;
  speed: number;
  alpha: number;
  agl: number;
  elapsed: number;
  throttle: number;
  afterburner: boolean;
  /** How far ahead of the scroll the jet is sitting, in world pixels. */
  lane: number;
  /** World Y the raid camera is built from. Increases as the map scrolls down. */
  scroll: number;
  traffic: FlightContact[];
  gate: FlightVec;
  gateRadius: number;
  gateHealth: number;
  lock: LockState;
  lockTargetId: string | null;
  lockFill: number;
  missiles: number;
  /** AIM-9X count (short-range fiction). */
  aim9x: number;
  flying: FlightRound[];
  gunRounds: number;
  /** Short teaser sortie (Mackey opener). */
  teaser: boolean;
  gunCooldown: number;
  tracers: FlightRound[];
  flares: number;
  bursts: FlightRound[];
  inbound: FlightRound | null;
  threatTimer: number;
  threatWait: number;
  /** Countdown before an inbound shot is released (missile warning telegraph). */
  threatLead: number;
  damage: number;
  selected: FlightWeapon;
  warnings: FlightWarnings;
  fail: FlightFail | null;
  limit: number;
  nextId: number;
};

/** World width of the raid. It maps across the full cabinet. */
export const FIELD_W = 480;
/** World distance visible from the bottom of the screen to the top. */
export const VIEW_DEPTH = 270;
export const RADAR_METERS = 8000;

const CRUISE = 40;
const IDLE = 28;
const AFTERBURNER = 60;
const STRAFE = 185;
const SLOT = 150;
const SLOT_MIN = -48;
const LEAD = 64;
const LOCK_TIME = 1.0;
const SEEKER_X = 120;
const SEEKER_Y = 620;
const GUN_RATE = 8;
const GUN_SPEED = 560;
const GUN_LIFE = 0.5;
const GUN_DAMAGE = 3;
const MISSILE_SPEED = 360;
const MISSILE_DAMAGE = 40;
const INBOUND_SPEED = 85;
const INBOUND_HIT = 30;
const HULL = 14;
const LIMIT = 130;
const TEASER_LIMIT = 58;
const THREAT_LEAD = 0.55;
const LANE_RESPONSIVENESS = 4.5;
const THROTTLE_RESPONSIVENESS = 2.2;
const SPEED_RESPONSIVENESS = 1.0;

/**
 * Teaser tuning. The teaser flies over the Claw Islands art, which is only about 864 world
 * units long, so it cannot simply be made longer. It used to start an enemy fighter head on
 * in the player's lane: hands off, the jet hit it at 2.2 s, and no line of play lasted past
 * about 8 s of the 35 s limit. Holding the gun cleared it in 3 s.
 */
/** Teaser cruise as a share of normal speed: the same short map takes about twice as long. */
// Was 0.55 of the old 78 cruise. Cruise is now 40 for every sortie, about that same teaser
// pace, so a second slow-down on top made an idle teaser outlast its map.
export const TEASER_SPEED = 1;
/** Seconds at the start of the teaser in which nothing can hit the jet. */
export const TEASER_GRACE = 4;
/**
 * Seconds at the start of every other sortie in which nothing can hit the jet. One hit
 * ends a flight, and the flight tutorial used to end in about 2 seconds.
 */
export const OPENING_GRACE = 6;
/** The teaser's point sits inside the map, so the run ends before the art stops scrolling. */
export const TEASER_GATE_Y = 790;
/** Missiles can only lock the teaser's point from this close, so it can't be cleared at once. */
const TEASER_POINT_LOCK = 300;

export function cameraY(state: Pick<FlightState, "scroll">): number {
  return state.scroll - LEAD;
}

export function throttleDetent(lever: number): number {
  const value = clamp(lever, -1, 1);
  if (value > 0.5) return 1;
  if (value >= -0.5) return 0;
  return -1;
}

export function wrapHeading(degrees: number): number {
  const turns = degrees % 360;
  return turns < 0 ? turns + 360 : turns;
}

export function forwardOf(state: FlightState): FlightVec {
  void state;
  return { x: 0, y: 1, z: 0 };
}

export function headingOf(state: FlightState): number {
  void state;
  return 0;
}

export function pitchOf(state: FlightState): number {
  return state.lane / SLOT;
}

export function bankOf(state: FlightState): number {
  return (state.position.x - FIELD_W / 2) / (FIELD_W / 2);
}

export function radarBlip(
  origin: FlightVec,
  _headingRadians: number,
  contact: FlightVec,
  range: number,
): { x: number; y: number; distance: number } | null {
  const forward = contact.y - origin.y;
  const lateral = contact.x - origin.x;
  const span = Math.hypot(forward, lateral);
  if (span > range || range <= 0 || forward < 0) return null;
  const unitRange = span / range;
  return {
    x: (lateral / (span || 1)) * unitRange,
    y: -(forward / (span || 1)) * unitRange,
    distance: span,
  };
}

export type FlightCreateOpts = {
  teaser?: boolean;
  aim9x?: number;
  aim120?: number;
  /** Sortie length in seconds (from hangar fuel). Ignored for the teaser. */
  flightSeconds?: number;
};

/** Arcade flight seed. Teaser is a short splash-and-recover mission (Mackey). */
export function createArcadeFlight(opts: FlightCreateOpts = {}): FlightState {
  const teaser = opts.teaser === true;
  const scroll = 200;
  const cruise = teaser ? CRUISE * TEASER_SPEED : CRUISE;
  return {
    phase: "flying",
    position: { x: FIELD_W / 2, y: scroll, z: 0 },
    velocity: { x: 0, y: cruise, z: 0 },
    aim: { x: 0, y: 0, z: 0, w: 1 },
    pitchRate: 0,
    rollRate: 0,
    speed: cruise,
    alpha: 0,
    agl: 400,
    elapsed: 0,
    throttle: 0,
    afterburner: false,
    lane: 0,
    scroll,
    traffic: teaser ? teaserRaid() : raid(),
    gate: { x: FIELD_W / 2, y: teaser ? TEASER_GATE_Y : 1680, z: 0 },
    gateRadius: 26,
    gateHealth: teaser ? 18 : 36,
    lock: "none",
    lockTargetId: null,
    lockFill: 0,
    missiles: opts.aim120 ?? 4,
    aim9x: opts.aim9x ?? 2,
    flying: [],
    // Public F-15E cutaways label a 500-round magazine for the 20 mm gun.
    gunRounds: 500,
    gunCooldown: 0,
    tracers: [],
    flares: 8,
    bursts: [],
    inbound: null,
    threatTimer: 0,
    // The teaser holds fire until 10 s: its aimed shots hit a jet that never moves.
    threatWait: teaser ? 10 : 3.2,
    threatLead: 0,
    damage: 0,
    selected: "gun",
    warnings: { stall: false, lowAltitude: false, missile: false, critical: false },
    fail: null,
    limit: teaser ? TEASER_LIMIT : opts.flightSeconds ?? LIMIT,
    nextId: 1,
    teaser,
  };
}

/** @deprecated Prefer createArcadeFlight. */
export function createF22Flight(): FlightState {
  return createArcadeFlight();
}

export function stepFlight(state: FlightState, stick: FlightStick, dt: number): FlightState {
  const step = clamp(dt, 0, 0.05);
  const next = cloneState(state);
  if (next.phase !== "flying" || step <= 0) return next;
  next.elapsed += step;
  flyJet(next, stick, step);
  flyTraffic(next, step);
  updateLock(next, step);
  fireWeapons(next, stick);
  flyRounds(next, step);
  launchThreat(next, step);
  if (stick.flare) popFlare(next);
  scoreHits(next);
  settle(next);
  return next;
}

function flyJet(next: FlightState, stick: FlightStick, dt: number): void {
  const commanded = clamp(stick.throttle ?? 0, -1, 1);
  next.throttle = lerp(next.throttle, commanded, 1 - Math.exp(-dt * THROTTLE_RESPONSIVENESS));
  next.afterburner = next.throttle > 0.55;
  const target = speedFor(next.throttle) * (next.teaser ? TEASER_SPEED : 1);
  next.speed = lerp(next.speed, target, 1 - Math.exp(-dt * SPEED_RESPONSIVENESS));
  const slotTarget = clamp(stick.pitch, -1, 1) * SLOT;
  next.lane = clamp(lerp(next.lane, slotTarget, 1 - Math.exp(-dt * LANE_RESPONSIVENESS)), SLOT_MIN, SLOT);
  next.scroll += next.speed * dt;
  const strafe = clamp(stick.bank, -1, 1) * STRAFE;
  next.position.x = clamp(next.position.x + strafe * dt, 36, FIELD_W - 36);
  next.position.y = next.scroll + next.lane;
  next.velocity.x = strafe;
  next.velocity.y = next.speed;
  next.pitchRate = slotTarget;
  next.rollRate = stick.bank;
  next.alpha = 0;
  next.agl = 400;
}

function flyTraffic(next: FlightState, dt: number): void {
  for (const craft of next.traffic) {
    if (!craft.alive) continue;
    craft.position.y += craft.velocity.y * dt;
    if (craft.label === "TURRET") continue;

    const ahead = craft.position.y - next.position.y;
    const inCone = ahead > 40 && ahead < 420 && Math.abs(craft.position.x - next.position.x) < 160;

    if (craft.label === "DRONE") {
      const amp = 48;
      const drift = Math.sin(next.elapsed * 2.4 + craft.position.y * 0.02) * amp * dt;
      craft.position.x = clamp(craft.position.x + drift, 28, FIELD_W - 28);
      continue;
    }

    // Fighters: weave, and bank toward the player when in a forward cone. Not in the
    // teaser: a first-time player flying hands-off must not be rammed (it was at 14.6 s).
    const weave = Math.sin(next.elapsed * 1.05 + craft.position.y * 0.008) * 18 * dt;
    let chase = 0;
    if (inCone && !next.teaser) {
      const dx = next.position.x - craft.position.x;
      chase = clamp(dx * 0.55, -55, 55) * dt;
    }
    craft.position.x = clamp(craft.position.x + weave + chase, 28, FIELD_W - 28);
  }
}

function updateLock(next: FlightState, dt: number): void {
  const target = seekerTarget(next);
  if (!target) {
    next.lock = "none";
    next.lockTargetId = null;
    next.lockFill = 0;
    return;
  }
  if (next.lockTargetId !== target.id) {
    next.lockTargetId = target.id;
    next.lock = "selected";
    next.lockFill = 0;
    return;
  }
  if (next.lock === "locked") {
    next.lockFill = 1;
    return;
  }
  next.lockFill = Math.min(1, next.lockFill + dt / LOCK_TIME);
  next.lock = next.lockFill >= 1 ? "locked" : "acquiring";
}

function fireWeapons(next: FlightState, stick: FlightStick): void {
  if (stick.fireGun && next.gunRounds > 0 && next.gunCooldown <= 0) {
    next.gunRounds -= 1;
    next.gunCooldown = 1 / GUN_RATE;
    next.selected = "gun";
    next.tracers.push(round(next, "gun", "friendly", next.position.x - 8, next.position.y + 18, 0, GUN_SPEED, false));
    next.tracers.push(round(next, "gun", "friendly", next.position.x + 8, next.position.y + 18, 0, GUN_SPEED, false));
  }
  if (stick.fireMissile && next.lock === "locked") {
    // Prefer AIM-9X, then AIM-120 (missiles). Training fiction loadout.
    if (next.aim9x > 0) {
      next.aim9x -= 1;
      next.selected = "missile";
      const shot = round(next, "missile", "friendly", next.position.x, next.position.y + 20, 0, MISSILE_SPEED, true);
      shot.store = "aim9x";
      next.flying.push(shot);
      next.lock = "acquiring";
      next.lockFill = 0.35;
    } else if (next.missiles > 0) {
      next.missiles -= 1;
      next.selected = "missile";
      const shot = round(next, "missile", "friendly", next.position.x, next.position.y + 20, 0, MISSILE_SPEED, true);
      shot.store = "aim120";
      next.flying.push(shot);
      next.lock = "acquiring";
      next.lockFill = 0.35;
    }
  }
}

function flyRounds(next: FlightState, dt: number): void {
  next.gunCooldown = Math.max(0, next.gunCooldown - dt);
  const target = pointOf(next, next.lockTargetId);
  next.flying = next.flying.flatMap((shot) => {
    if (shot.guide && target) steer(shot, target, dt);
    shot.position.x += shot.velocity.x * dt;
    shot.position.y += shot.velocity.y * dt;
    shot.age += dt;
    return shot.age > 4 ? [] : [shot];
  });
  next.tracers = next.tracers.flatMap((shot) => {
    shot.position.x += shot.velocity.x * dt;
    shot.position.y += shot.velocity.y * dt;
    shot.age += dt;
    return shot.age > GUN_LIFE ? [] : [shot];
  });
  next.bursts = next.bursts.flatMap((shot) => {
    shot.age += dt;
    return shot.age > 1.1 ? [] : [shot];
  });
  const hostile = next.flying.filter((shot) => shot.team === "hostile");
  next.inbound = hostile.length > 0 ? hostile[hostile.length - 1] ?? null : null;
}

function launchThreat(next: FlightState, dt: number): void {
  next.threatWait = Math.max(0, next.threatWait - dt);
  if (next.threatWait > 0) return;

  if (next.threatLead > 0) {
    next.threatLead = Math.max(0, next.threatLead - dt);
    if (next.threatLead > 0) return;
    const shooter = nearestAhead(next);
    if (!shooter) {
      next.threatTimer = 1.2;
      return;
    }
    fireInbound(next, shooter);
    next.threatTimer = threatInterval(shooter);
    return;
  }

  next.threatTimer -= dt;
  if (next.threatTimer > 0) return;
  const shooter = nearestAhead(next);
  if (!shooter) return;
  // Telegraph: missile warning before the round leaves the rail.
  next.threatLead = THREAT_LEAD;
}

function fireInbound(next: FlightState, shooter: FlightContact): void {
  const tracking = shooter.label === "TURRET" ? 0.9 : shooter.label === "ENEMY FIGHTER" ? 0.6 : 0.4;
  const aim = clamp((next.position.x - shooter.position.x) * tracking, -70, 70);
  next.flying.push(
    round(next, "inbound", "hostile", shooter.position.x, shooter.position.y - 8, aim, -INBOUND_SPEED, false),
  );
}

function threatInterval(shooter: FlightContact): number {
  if (shooter.label === "TURRET") return 2.8;
  if (shooter.label === "ENEMY FIGHTER") return 2.0;
  return 1.7;
}

function popFlare(next: FlightState): void {
  if (next.flares <= 0) return;
  next.flares -= 1;
  next.bursts.push(round(next, "flare", "friendly", next.position.x, next.position.y - 16, 0, -20, false));
  next.flying = next.flying.filter((shot) => shot.team !== "hostile" || distance(shot.position, next.position) >= 150);
  next.inbound = null;
  next.threatLead = 0;
}

function scoreHits(next: FlightState): void {
  // Each friendly round hits at most one thing, then is spent. It used to keep going,
  // so one missile could damage the point and every contact overlapping it.
  for (const shot of [...next.flying, ...next.tracers]) {
    if (shot.team !== "friendly") continue;
    const damage = shot.kind === "missile" ? MISSILE_DAMAGE : GUN_DAMAGE;
    if (next.gateHealth > 0 && distance(shot.position, next.gate) < next.gateRadius) {
      next.gateHealth = Math.max(0, next.gateHealth - damage);
      removeRound(next, shot);
      continue;
    }
    const craft = next.traffic.find((item) => item.alive && distance(shot.position, item.position) <= item.radius);
    if (!craft) continue;
    craft.health -= damage;
    if (craft.health <= 0) craft.alive = false;
    removeRound(next, shot);
  }
  // Opening grace: a first-time player is still finding the controls.
  if (next.elapsed < (next.teaser ? TEASER_GRACE : OPENING_GRACE)) {
    if (next.gateHealth <= 0) {
      next.phase = "cleared";
      next.fail = null;
    }
    return;
  }
  for (const shot of next.flying) {
    if (shot.team !== "hostile") continue;
    if (distance(shot.position, next.position) >= HULL + 6) continue;
    next.damage = Math.min(100, next.damage + INBOUND_HIT);
    removeRound(next, shot);
    if (next.damage >= 100) {
      fail(next, "damage");
      return;
    }
  }
  for (const craft of next.traffic) {
    if (!craft.alive) continue;
    if (distance(craft.position, next.position) < craft.radius + HULL) {
      next.damage = 100;
      fail(next, "collision");
      return;
    }
  }
  if (next.gateHealth <= 0) {
    next.phase = "cleared";
    next.fail = null;
    return;
  }
  if (next.position.y > next.gate.y + 90) {
    fail(next, "missed");
    return;
  }
  if (next.elapsed >= next.limit) fail(next, "timeout");
}

function settle(next: FlightState): void {
  const hostileNear = next.flying.some((shot) => shot.team === "hostile" && distance(shot.position, next.position) < 260);
  next.warnings = {
    stall: false,
    lowAltitude: false,
    missile: hostileNear || next.threatLead > 0,
    critical: next.damage >= 75,
  };
}

function seekerTarget(state: FlightState): { id: string; position: FlightVec } | null {
  const pointInReach = !state.teaser || state.gate.y - state.position.y < TEASER_POINT_LOCK;
  if (state.gateHealth > 0 && pointInReach && inSeeker(state, state.gate)) return { id: "point", position: state.gate };
  let best: FlightContact | null = null;
  let bestDy = SEEKER_Y;
  for (const craft of state.traffic) {
    if (!craft.alive || !inSeeker(state, craft.position)) continue;
    const dy = craft.position.y - state.position.y;
    if (dy < bestDy) {
      best = craft;
      bestDy = dy;
    }
  }
  return best ? { id: best.id, position: best.position } : null;
}

function inSeeker(state: FlightState, point: FlightVec): boolean {
  const dx = point.x - state.position.x;
  const dy = point.y - state.position.y;
  return dy > 20 && dy < SEEKER_Y && Math.abs(dx) < SEEKER_X;
}

function pointOf(state: FlightState, id: string | null): FlightVec | null {
  if (!id) return null;
  if (id === "point" && state.gateHealth > 0) return state.gate;
  const craft = state.traffic.find((item) => item.id === id && item.alive);
  return craft?.position ?? null;
}

function nearestAhead(state: FlightState): FlightContact | null {
  let best: FlightContact | null = null;
  let bestDy = 460;
  for (const craft of state.traffic) {
    if (!craft.alive) continue;
    const dy = craft.position.y - state.position.y;
    if (dy < 36 || dy > bestDy) continue;
    best = craft;
    bestDy = dy;
  }
  return best;
}

function steer(shot: FlightRound, target: FlightVec, dt: number): void {
  const dx = target.x - shot.position.x;
  const dy = target.y - shot.position.y;
  const span = Math.hypot(dx, dy) || 1;
  const blend = 1 - Math.exp(-dt * 7);
  shot.velocity.x = lerp(shot.velocity.x, (dx / span) * MISSILE_SPEED, blend);
  shot.velocity.y = lerp(shot.velocity.y, (dy / span) * MISSILE_SPEED, blend);
}

function removeRound(state: FlightState, shot: FlightRound): void {
  state.flying = state.flying.filter((item) => item.id !== shot.id);
  state.tracers = state.tracers.filter((item) => item.id !== shot.id);
}

function fail(state: FlightState, reason: FlightFail): void {
  state.phase = "failed";
  state.fail = reason;
}

function teaserRaid(): FlightContact[] {
  // A fighter and 3 drones, all off the centre lane the jet starts in (x 240), so
  // contact needs a turn into them. They drift about 25 units side to side.
  return [
    fighter("b1", 330, 760),
    drone("d1", 150, 700),
    drone("d2", 330, 880),
    drone("d3", 160, 980),
  ];
}

function raid(): FlightContact[] {
  // Readable waves with gaps: drones → fighters → turret corridor → gate escort.
  const drones: Array<[number, number]> = [
    [160, 480],
    [300, 540],
    [100, 600],
    [380, 640],
  ];
  const jets: Array<[number, number]> = [
    [120, 880],
    [360, 940],
    [240, 1020],
    [80, 1160],
    [400, 1220],
  ];
  const pads: Array<[number, number]> = [
    [150, 1400],
    [330, 1480],
    [90, 1580],
    [390, 1660],
  ];
  const escort: Array<[number, number]> = [
    [180, 1760],
    [300, 1820],
  ];
  return [
    ...drones.map(([x, y], index) => drone(`d${index + 1}`, x, y)),
    ...jets.map(([x, y], index) => fighter(`b${index + 1}`, x, y)),
    ...pads.map(([x, y], index) => turret(`t${index + 1}`, x, y)),
    ...escort.map(([x, y], index) => fighter(`e${index + 1}`, x, y)),
  ];
}

function fighter(id: string, x: number, y: number): FlightContact {
  return {
    id,
    label: "ENEMY FIGHTER",
    team: "hostile",
    position: { x, y, z: 0 },
    velocity: { x: 0, y: -14, z: 0 },
    radius: 20,
    health: 18,
    maxHealth: 18,
    alive: true,
  };
}

function drone(id: string, x: number, y: number): FlightContact {
  return {
    id,
    label: "DRONE",
    team: "hostile",
    position: { x, y, z: 0 },
    velocity: { x: 0, y: -18, z: 0 },
    radius: 14,
    health: 6,
    maxHealth: 6,
    alive: true,
  };
}

function turret(id: string, x: number, y: number): FlightContact {
  return {
    id,
    label: "TURRET",
    team: "hostile",
    position: { x, y, z: 0 },
    velocity: { x: 0, y: 0, z: 0 },
    radius: 16,
    health: 22,
    maxHealth: 22,
    alive: true,
  };
}

function round(
  state: FlightState,
  kind: RoundKind,
  team: ContactTeam,
  x: number,
  y: number,
  vx: number,
  vy: number,
  guide: boolean,
): FlightRound {
  const id = state.nextId;
  state.nextId += 1;
  return { id, kind, team, position: { x, y, z: 0 }, velocity: { x: vx, y: vy, z: 0 }, age: 0, guide };
}

function speedFor(throttle: number): number {
  if (throttle > 0.5) return AFTERBURNER;
  if (throttle < -0.5) return IDLE;
  return CRUISE;
}

function distance(a: FlightVec, b: FlightVec): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function cloneState(state: FlightState): FlightState {
  return {
    ...state,
    position: { ...state.position },
    velocity: { ...state.velocity },
    aim: { ...state.aim },
    gate: { ...state.gate },
    warnings: { ...state.warnings },
    traffic: state.traffic.map((craft) => ({
      ...craft,
      position: { ...craft.position },
      velocity: { ...craft.velocity },
    })),
    flying: state.flying.map(cloneRound),
    tracers: state.tracers.map(cloneRound),
    bursts: state.bursts.map(cloneRound),
    inbound: state.inbound ? cloneRound(state.inbound) : null,
  };
}

function cloneRound(shot: FlightRound): FlightRound {
  return { ...shot, position: { ...shot.position }, velocity: { ...shot.velocity } };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
