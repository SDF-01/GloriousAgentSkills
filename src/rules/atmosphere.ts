const T0 = 288.15;
const LAPSE = 0.0065;
const R = 287.05;
const GAMMA = 1.4;
const G = 9.80665;

const TROPOSPHERE = 11000;

export const METERS_TO_FEET = 3.280839895;
export const MPS_TO_KNOTS = 1.943844492;

export function isaTemperature(meters: number): number {
  const altitude = Math.min(Math.max(meters, 0), TROPOSPHERE);
  return T0 - LAPSE * altitude;
}

export function speedOfSound(meters: number): number {
  return Math.sqrt(GAMMA * R * isaTemperature(meters));
}

export function densityRatio(meters: number): number {
  const theta = isaTemperature(meters) / T0;
  const exponent = G / (R * LAPSE) - 1;
  return theta ** exponent;
}

export function machOf(trueAirspeed: number, meters: number): number {
  return trueAirspeed / speedOfSound(meters);
}

/** Equivalent airspeed. This is not indicated airspeed. */
export function equivalentAirspeed(trueAirspeed: number, meters: number): number {
  return trueAirspeed * Math.sqrt(densityRatio(meters));
}
