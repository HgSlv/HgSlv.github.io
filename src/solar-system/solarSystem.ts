import * as THREE from "three";
import { radialGradientTexture } from "../radialGradientTexture";
import { SUN, PLANETS, EARTH, YEAR_IN_SECONDS } from "./bodies";
import { createBody, createTiltedAxis } from "./bodyMesh";
import { addArtificialSatellites, addMoon } from "./earthSatellites";
import { createFastForward } from "./fastForward";
import { placeAt, type MovingBody } from "./motion";
import { createSatelliteSwarm } from "./satelliteSwarm";
import { DEGREES_PER_HOUR, skyRotation, solarHoursAt } from "./timeOfDay";

function linearColor(hex: number): THREE.Color {
  return new THREE.Color().setHex(hex, THREE.LinearSRGBColorSpace);
}

// Intensities carry the π that r155+ lights dropped; linear colours keep the original tint.
const SUNLIGHT_INTENSITY = 2.2 * Math.PI;
const SUNLIGHT_COLOR = linearColor(0xfff4e0);
const NIGHT_SIDE_FILL = 0.08 * Math.PI;
// Keeps the shaded walls of the monuments from going black.
const CITY_SHADE_FILL = 0.6 * Math.PI;
const NIGHT_SIDE_COLOR = linearColor(0x404a66);
// Puts the Sun behind and left of the camera, so buildings get a lit and a shaded side.
const START_ORBIT_DEGREES = 30;
const NOON_ORBIT_DEGREES = 90;
// Approximate, as it leaves out Earth's tilt.
const START_SOLAR_HOURS =
  12 + (NOON_ORBIT_DEGREES - START_ORBIT_DEGREES) / DEGREES_PER_HOUR;
const DAY_SECONDS = 12;
const DAYS_PER_YEAR = 365.25;
const NO_RANGE_LIMIT = 0;
const NO_DECAY = 0;
export const EUROPE_AND_AFRICA_LONGITUDE = 15;
const SUN_GLOW_SIZE_IN_RADII = 3;
const GLOW_TEXTURE_SIZE = 128;

// SphereGeometry puts the map's prime meridian on +x and the camera looks from +z.
function turnToFaceCamera(mesh: THREE.Mesh, longitudeDegrees: number): void {
  mesh.geometry.rotateY(
    -Math.PI / 2 - THREE.MathUtils.degToRad(longitudeDegrees),
  );
}

function createSunGlow(): THREE.Sprite {
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: radialGradientTexture(GLOW_TEXTURE_SIZE, [
        [0, "rgba(255, 250, 230, 1)"],
        [0.3, "rgba(255, 220, 160, 0.6)"],
        [0.5, "rgba(255, 170, 90, 0.2)"],
        [1, "rgba(255, 120, 40, 0)"],
      ]),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.scale.setScalar(SUN.radius * SUN_GLOW_SIZE_IN_RADII);
  return glow;
}

export const solarSystem = new THREE.Group();

const nightSideLight = new THREE.AmbientLight(
  NIGHT_SIDE_COLOR,
  NIGHT_SIDE_FILL,
);

export function setCityFill(raised: boolean): void {
  nightSideLight.intensity = raised ? CITY_SHADE_FILL : NIGHT_SIDE_FILL;
}

// The Sun is the light source, so it is unlit itself; planets get a day and a night side.
const sun = {
  mesh: createBody(SUN, THREE.MeshBasicMaterial),
  spinSpeed: SUN.spinSpeed,
};
// The camera stays over Europe, so Earth's spin shows as everything else turning the other way.
const sky = new THREE.Group();
const moonSky = new THREE.Group();
sky.add(createTiltedAxis(sun.mesh, SUN));
solarSystem.add(
  sky,
  createSunGlow(),
  new THREE.PointLight(
    SUNLIGHT_COLOR,
    SUNLIGHT_INTENSITY,
    NO_RANGE_LIMIT,
    NO_DECAY,
  ),
  nightSideLight,
);

const planets = PLANETS.map((planet) => {
  const mesh = createBody(planet, THREE.MeshStandardMaterial);
  const carrier = createTiltedAxis(mesh, planet);
  (planet === EARTH ? solarSystem : sky).add(carrier);
  return { mesh, spinSpeed: planet.spinSpeed, carrier, orbit: planet };
});
const earthPlanet = planets[PLANETS.indexOf(EARTH)];
export const earth = earthPlanet.mesh;
export const earthCarrier = earthPlanet.carrier;
turnToFaceCamera(earth, EUROPE_AND_AFRICA_LONGITUDE);

const sunAndPlanets: readonly MovingBody[] = [sun, ...planets];
earthPlanet.carrier.add(moonSky);
const moon = addMoon(moonSky);
const swarm = createSatelliteSwarm();
earthPlanet.carrier.add(swarm.points);
const moveArtificialSatellites = addArtificialSatellites(
  earthPlanet.carrier,
  swarm,
);

let simulatedSeconds =
  THREE.MathUtils.degToRad(START_ORBIT_DEGREES) / EARTH.orbitSpeed;
const day = createFastForward(DAY_SECONDS);
const year = createFastForward(DAY_SECONDS * DAYS_PER_YEAR);
tick(0, false);

export function startAtBerlinDaylight(): void {
  // Close enough: Berlin is at 13.4°.
  const solarHours = solarHoursAt(new Date(), EUROPE_AND_AFRICA_LONGITUDE);
  day.skipTo((solarHours - START_SOLAR_HOURS) / 24);
}

// The satellites keep their own pace: next to a day this short they would seem to fly backwards.
export function tick(elapsedSeconds: number, daysPass: boolean): void {
  simulatedSeconds += elapsedSeconds;
  const daysAhead = day.advance(elapsedSeconds, daysPass);
  const yearsAhead = year.advance(elapsedSeconds, daysPass);
  placeAt(
    sunAndPlanets,
    simulatedSeconds,
    simulatedSeconds + yearsAhead * YEAR_IN_SECONDS,
  );
  placeAt([moon], simulatedSeconds);
  // Circling the Sun takes one turn a year off the days, so Earth spins once more than it has days.
  const earthTurns = daysAhead + yearsAhead;
  skyRotation(earthTurns, EARTH.axialTiltDegrees, sky.quaternion);
  earthCarrier.position.applyQuaternion(sky.quaternion);
  moonSky.rotation.y = -2 * Math.PI * earthTurns;
  swarm.update(simulatedSeconds);
  moveArtificialSatellites();
}
