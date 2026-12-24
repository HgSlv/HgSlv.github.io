import { MathUtils } from "three";
import type { Stop } from "./stops";

export interface Pose {
  distance: number;
  azimuthDegrees: number;
  elevationDegrees: number;
}

export interface Viewport {
  width: number;
  height: number;
}

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Offset {
  x: number;
  y: number;
  z: number;
}

const EARTH_RADIUS = 0.6371;
export const FIELD_OF_VIEW_DEGREES = 30;
// Matches the CSS breakpoint where the panel turns into a bottom sheet.
const SIDE_PANEL_MIN_WIDTH = 720;
const BASE_SECONDS = 0.9;
const SECONDS_PER_DOUBLING = 0.35;
const MAX_SECONDS = 2.4;

export function freeArea(viewport: Viewport, panelBox: Rect): Rect {
  const { width, height } = viewport;
  return width >= SIDE_PANEL_MIN_WIDTH
    ? { left: panelBox.right, top: 0, right: width, bottom: height }
    : { left: 0, top: 0, right: width, bottom: panelBox.top };
}

export function distanceFor(
  stop: Stop,
  viewport: Viewport,
  panelBox: Rect,
): number {
  const free = freeArea(viewport, panelBox);
  const freeWidth = free.right - free.left;
  const freeHeight = free.bottom - free.top;
  if (stop.distance !== undefined) {
    const portrait = freeHeight > freeWidth;
    return portrait ? (stop.portraitDistance ?? stop.distance) : stop.distance;
  }
  const smallerSide = Math.min(freeWidth, freeHeight);
  const halfTan =
    (Math.tan(MathUtils.degToRad(FIELD_OF_VIEW_DEGREES / 2)) * smallerSide) /
    viewport.height;
  return EARTH_RADIUS / Math.sin(stop.fill * Math.atan(halfTan));
}

// Pixels to move the projection centre so it sits in the middle of the free area.
export function centreOffset(
  viewport: Viewport,
  panelBox: Rect,
): { x: number; y: number } {
  const free = freeArea(viewport, panelBox);
  return {
    x: (free.left + free.right) / 2 - viewport.width / 2,
    y: (free.top + free.bottom) / 2 - viewport.height / 2,
  };
}

export function normaliseDegrees(degrees: number): number {
  return degrees - 360 * Math.ceil((degrees - 180) / 360);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
}

export function interpolatePose(from: Pose, to: Pose, t: number): Pose {
  const eased = easeInOutCubic(t);
  const fromAzimuth = normaliseDegrees(from.azimuthDegrees);
  const azimuthDelta = normaliseDegrees(to.azimuthDegrees - fromAzimuth);
  return {
    distance: from.distance * (to.distance / from.distance) ** eased,
    azimuthDegrees: fromAzimuth + azimuthDelta * eased,
    elevationDegrees:
      from.elevationDegrees +
      (to.elevationDegrees - from.elevationDegrees) * eased,
  };
}

export const EARTH_CENTRE: Offset = { x: 0, y: 0, z: 0 };

export function interpolateAim(from: Offset, to: Offset, t: number): Offset {
  const eased = easeInOutCubic(t);
  return {
    x: from.x + (to.x - from.x) * eased,
    y: from.y + (to.y - from.y) * eased,
    z: from.z + (to.z - from.z) * eased,
  };
}

export function durationFor(
  from: Pose,
  to: Pose,
  reducedMotion: boolean,
): number {
  if (reducedMotion) return 0;
  const doublings = Math.abs(Math.log2(to.distance / from.distance));
  return Math.min(MAX_SECONDS, BASE_SECONDS + SECONDS_PER_DOUBLING * doublings);
}

export function offsetFor(pose: Pose): Offset {
  const azimuth = MathUtils.degToRad(pose.azimuthDegrees);
  const elevation = MathUtils.degToRad(pose.elevationDegrees);
  return {
    x: pose.distance * Math.cos(elevation) * Math.sin(azimuth),
    y: pose.distance * Math.sin(elevation),
    z: pose.distance * Math.cos(elevation) * Math.cos(azimuth),
  };
}

export function poseOf({ x, y, z }: Offset): Pose {
  const distance = Math.hypot(x, y, z);
  return {
    distance,
    azimuthDegrees: MathUtils.radToDeg(Math.atan2(x, z)),
    elevationDegrees: MathUtils.radToDeg(Math.asin(y / distance)),
  };
}
