import * as THREE from "three";
import { radialGradientTexture } from "../radialGradientTexture";
import { SUN, PLANETS, EARTH } from "./bodies";
import { createBody, createTiltedAxis } from "./bodyMesh";
import { addArtificialSatellites, addMoon } from "./earthSatellites";
import { placeAt, type MovingBody } from "./motion";
import { createSatelliteSwarm } from "./satelliteSwarm";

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
solarSystem.add(
  createTiltedAxis(sun.mesh, SUN),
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
  solarSystem.add(carrier);
  return { mesh, spinSpeed: planet.spinSpeed, carrier, orbit: planet };
});
const earthPlanet = planets[PLANETS.indexOf(EARTH)];
export const earth = earthPlanet.mesh;
export const earthCarrier = earthPlanet.carrier;
turnToFaceCamera(earth, EUROPE_AND_AFRICA_LONGITUDE);

const movingBodies: readonly MovingBody[] = [
  sun,
  ...planets,
  addMoon(earthPlanet.carrier),
];
const swarm = createSatelliteSwarm();
earthPlanet.carrier.add(swarm.points);
const moveArtificialSatellites = addArtificialSatellites(
  earthPlanet.carrier,
  swarm,
);

let simulatedSeconds =
  THREE.MathUtils.degToRad(START_ORBIT_DEGREES) / EARTH.orbitSpeed;
placeAt(movingBodies, simulatedSeconds);

export function tick(elapsedSeconds: number): void {
  simulatedSeconds += elapsedSeconds;
  placeAt(movingBodies, simulatedSeconds);
  swarm.update(simulatedSeconds);
  moveArtificialSatellites();
}
