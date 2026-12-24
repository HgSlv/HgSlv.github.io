import type * as THREE from "three";
import type { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { Stop } from "./stops";
import {
  centreOffset,
  distanceFor,
  durationFor,
  EARTH_CENTRE,
  interpolateAim,
  interpolatePose,
  offsetFor,
  poseOf,
  type Offset,
  type Pose,
} from "./tween";

export interface Director {
  moveTo(stop: Stop): void;
  update(nowSeconds: number): void;
  // How far the current move has run, 0 to 1; 1 when idle.
  progress(): number;
  // Where the camera orbits now, from Earth's centre.
  aim(): Offset;
}

interface Tween {
  from: Pose;
  to: Pose;
  fromAim: Offset;
  toAim: Offset;
  duration: number;
  startedAt?: number;
}

function samePose(a: Pose, b: Pose): boolean {
  return (
    a.distance === b.distance &&
    a.azimuthDegrees === b.azimuthDegrees &&
    a.elevationDegrees === b.elevationDegrees
  );
}

export function createDirector(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  panel: HTMLElement,
): Director {
  let goal: Pose | null = null;
  let stop: Stop | null = null;
  let tween: Tween | null = null;
  let tweenProgress = 1;
  let aim = EARTH_CENTRE;

  const viewport = () => ({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  const applyViewOffset = () => {
    const { width, height } = viewport();
    const shift = centreOffset(viewport(), panel.getBoundingClientRect());
    camera.setViewOffset(width, height, -shift.x, -shift.y, width, height);
  };

  const currentPose = (): Pose =>
    poseOf({
      x: camera.position.x - controls.target.x,
      y: camera.position.y - controls.target.y,
      z: camera.position.z - controls.target.z,
    });

  const resolve = (next: Stop): Pose => ({
    distance: distanceFor(next, viewport(), panel.getBoundingClientRect()),
    azimuthDegrees: next.azimuthDegrees,
    elevationDegrees: next.elevationDegrees,
  });

  const retarget = (next: Stop, animate: boolean) => {
    const to = resolve(next);
    const previous = stop;
    stop = next;
    const toAim = next.aim ?? EARTH_CENTRE;
    if (goal && samePose(goal, to) && previous?.aim === next.aim) return;
    const from = currentPose();
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const duration = animate && goal ? durationFor(from, to, reducedMotion) : 0;
    goal = to;
    tween = { from, to, fromAim: aim, toAim, duration };
    tweenProgress = 0;
  };

  const placeCamera = (pose: Pose) => {
    const offset = offsetFor(pose);
    camera.position.set(
      controls.target.x + offset.x,
      controls.target.y + offset.y,
      controls.target.z + offset.z,
    );
    camera.lookAt(controls.target);
    const polarAngle = Math.PI / 2 - (pose.elevationDegrees * Math.PI) / 180;
    controls.minPolarAngle = polarAngle;
    controls.maxPolarAngle = polarAngle;
  };

  window.addEventListener("resize", () => {
    applyViewOffset();
    if (stop) retarget(stop, false);
  });

  return {
    moveTo(next) {
      applyViewOffset();
      retarget(next, true);
    },
    update(nowSeconds) {
      if (!tween) return;
      tween.startedAt ??= nowSeconds;
      tweenProgress =
        tween.duration === 0
          ? 1
          : Math.min(1, (nowSeconds - tween.startedAt) / tween.duration);
      aim = interpolateAim(tween.fromAim, tween.toAim, tweenProgress);
      placeCamera(interpolatePose(tween.from, tween.to, tweenProgress));
      if (tweenProgress === 1) tween = null;
    },
    progress: () => tweenProgress,
    aim: () => aim,
  };
}
