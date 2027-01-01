import * as THREE from "three";

const DEGREES_PER_HOUR = 15;
const Z_AXIS = new THREE.Vector3(0, 0, 1);
const earthAxis = new THREE.Vector3();

/** The time by the Sun at a longitude; it can fall outside 0–24. */
export function solarHoursAt(now: Date, longitudeDegrees: number): number {
  const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60;
  return utcHours + longitudeDegrees / DEGREES_PER_HOUR;
}

/**
 * How the sky has turned for a camera that spins along with Earth: the other
 * way round, about Earth's tilted axis.
 */
export function skyRotation(
  earthTurns: number,
  axialTiltDegrees: number,
  target: THREE.Quaternion,
): THREE.Quaternion {
  earthAxis
    .set(0, 1, 0)
    .applyAxisAngle(Z_AXIS, THREE.MathUtils.degToRad(axialTiltDegrees));
  return target.setFromAxisAngle(earthAxis, -2 * Math.PI * earthTurns);
}
