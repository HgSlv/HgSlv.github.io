import * as THREE from "three";
import { createDirector } from "./camera/director";
import { poseOf } from "./camera/tween";
import { stops, type Stop } from "./camera/stops";
import { textureLoaded } from "./loadColorTexture";
import SceneInit, { STARS_TEXTURE } from "./scene/SceneInit";
import {
  solarSystem,
  earth,
  earthCarrier,
  tick,
  setCityFill,
  startAtCurrentDaylight,
} from "./solar-system/solarSystem";
import { EARTH } from "./solar-system/bodies";
import { createMarkers } from "./places/markers";
import { createMonuments } from "./places/monuments";
import { cityStops, type CityStop } from "./places/places";
import { sections } from "./cv/cv";
import { startJourney } from "./journey/input";
import { byId, prefersReducedMotion } from "./overlay/dom";
import { setUpFullCv } from "./overlay/fullCv";
import { createPanel } from "./overlay/panel";
import { createCluster } from "./skills/cluster";
import { skillsOf } from "./skills/origins";
import { shouldPlay } from "./skills/playback";
import { createRise } from "./skills/rise";
import { showSceneLayout } from "./overlay/sceneLayout";

// Caps the step after a stall (e.g. a debugger pause) so planets don't jump.
const MAX_FRAME_SECONDS = 0.1;
// The camera is this far through its pull-back when the scene gives way to the galaxy.
const GALAXY_FADE_PROGRESS = 0.7;

// If WebGL is unavailable this throws and the page keeps its plain CV layout.
const sceneInit = new SceneInit(solarSystem);
const timer = new THREE.Timer();
timer.connect(document);

const panel = createPanel(sections);
const markers = createMarkers(earth);
const monuments = createMonuments(markers);
const cluster = createCluster(earthCarrier, markers);
const rise = createRise(markers);
const director = createDirector(
  sceneInit.camera,
  sceneInit.controls,
  byId("panel"),
);

// Tilted so a monument stands up like a toy on a table, with north still up on screen.
const CITY_TILT_DEGREES = 40;
const MONUMENT_MIDDLE_HEIGHT = 0.02;
const earthCentre = new THREE.Vector3();
const north = new THREE.Vector3();

function viewFromSouth({ place, distanceToMonument }: CityStop): Stop {
  earth.getWorldPosition(earthCentre);
  const ground = markers.worldPositionOf(place).sub(earthCentre);
  const up = ground.clone().normalize();
  const towardNorth = north.set(0, 1, 0).projectOnPlane(up).normalize();
  const tilt = THREE.MathUtils.degToRad(CITY_TILT_DEGREES);
  const view = up
    .clone()
    .multiplyScalar(Math.cos(tilt))
    .addScaledVector(towardNorth, -Math.sin(tilt));
  const { azimuthDegrees, elevationDegrees } = poseOf(view);
  const aim = ground.addScaledVector(up, MONUMENT_MIDDLE_HEIGHT);
  return {
    distance: distanceToMonument,
    azimuthDegrees,
    elevationDegrees,
    aim,
  };
}

function stopFor(sectionId: string): Stop {
  const city = cityStops[sectionId];
  return city ? viewFromSouth(city) : stops[sectionId];
}

const cameraOffset = new THREE.Vector3();

// The cluster keeps facing the camera, so turning the camera around Earth
// turns it around the cluster.
function cameraPose() {
  const { camera, controls } = sceneInit;
  return poseOf(cameraOffset.subVectors(camera.position, controls.target));
}

function playTransition(previousIndex: number | undefined, index: number) {
  const { id } = sections[index];
  const playing = shouldPlay(previousIndex, index);
  cluster.show(id);
  if (playing.gather) cluster.startGather();
  if (playing.rise) rise.play(cityStops[id].place, skillsOf(id));
}

let currentSectionId = "";
let galaxyShown = false;

function updateGalaxyView() {
  const shown =
    currentSectionId === "more" && director.progress() >= GALAXY_FADE_PROGRESS;
  if (shown === galaxyShown) return;
  galaxyShown = shown;
  document.body.classList.toggle("galaxy-view", shown);
}

// A deep link to the last section shows the galaxy at once, not faded in.
function showGalaxyAtOnce() {
  document.body.classList.add("galaxy-instant");
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      document.body.classList.remove("galaxy-instant"),
    ),
  );
}

// Only on the intro: elsewhere a city would turn to night while someone reads.
function daysPassOn(sectionId: string): boolean {
  return sectionId === "intro" && !prefersReducedMotion();
}

function updateFrame(timestamp: number) {
  timer.update(timestamp);
  tick(
    Math.min(timer.getDelta(), MAX_FRAME_SECONDS),
    daysPassOn(currentSectionId),
  );
  director.update(timestamp / 1000);
  sceneInit.follow(earth, director.aim());
  cluster.update(cameraPose(), director.progress());
  const city = cityStops[currentSectionId];
  if (city) monuments.faceCamera(city.place, sceneInit.camera);
  updateGalaxyView();
}

let previousIndex: number | undefined;

export const sceneReady = Promise.all([
  textureLoaded(EARTH.texture),
  textureLoaded(STARS_TEXTURE),
]);

function startScene() {
  sceneInit.onEachFrame(updateFrame);
  startJourney({
    ids: sections.map(({ id }) => id),
    canvas: byId("scene"),
    panel: byId("panel"),
    panelBody: byId("panel-body"),
    fullCv: setUpFullCv(),
    previousButton: byId("previous-section"),
    nextButton: byId("next-section"),
    show: (index, announce) => {
      panel.show(index, announce);
      const { id } = sections[index];
      if (previousIndex === undefined && id === "more") showGalaxyAtOnce();
      if (previousIndex === undefined && daysPassOn(id)) {
        startAtCurrentDaylight();
      }
      currentSectionId = id;
      markers.show(cityStops[id]?.place ?? null);
      setCityFill(id in cityStops);
      playTransition(previousIndex, index);
      previousIndex = index;
      director.moveTo(stopFor(id));
    },
  });
}

export function revealScene(): void {
  showSceneLayout(startScene);
}
