import * as THREE from "three";
import {
  box,
  BRICK,
  GLASS,
  mergeByMaterial,
  PANE,
  surface,
  WHITE_ROOF,
  windows,
  type Part,
} from "./toyParts";

// The plan is a wedge: a straight quay front along +z, with the west tip on the left.
const LENGTH = 36;
const WEST_DEPTH = 5;
const EAST_DEPTH = 11;
const BRICK_HEIGHT = 12;
const PLAZA_HEIGHT = 1.2;
const GLASS_BASE = BRICK_HEIGHT + PLAZA_HEIGHT;
const CURVED_SEGMENTS = 60;
const FLAT_SEGMENTS = 1;

const ROOF_PEAKS = [
  { along: 0, height: 45 },
  { along: 0.36, height: 35 },
  { along: 0.7, height: 31 },
  { along: 1, height: 33 },
];
const SAG_ALONG = 5;
const SAG_ACROSS = 1.5;

const sag = (t: number) => 4 * t * (1 - t);

function roofHeight(along: number, across: number): number {
  const next = Math.max(
    1,
    ROOF_PEAKS.findIndex((peak) => peak.along >= along),
  );
  const [from, to] = [ROOF_PEAKS[next - 1], ROOF_PEAKS[next]];
  const t = (along - from.along) / (to.along - from.along);
  return (
    THREE.MathUtils.lerp(from.height, to.height, t) -
    SAG_ALONG * sag(t) -
    SAG_ACROSS * sag(across)
  );
}

const xAt = (along: number) => (along - 0.5) * LENGTH;
const zAt = (along: number, across: number) =>
  -across * THREE.MathUtils.lerp(WEST_DEPTH, EAST_DEPTH, along);

type Corner = [along: number, across: number];
type HeightAt = (along: number, across: number) => number;

function wallsAroundPlan(
  material: THREE.Material,
  baseHeight: number,
  topHeightAt: HeightAt,
  segmentsPerSide: number,
) {
  const outline: Corner[] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
    [0, 0],
  ];
  const low = (corner: Corner) => [xAt(corner[0]), baseHeight, zAt(...corner)];
  const high = (corner: Corner) => [
    xAt(corner[0]),
    topHeightAt(...corner),
    zAt(...corner),
  ];
  const positions: number[] = [];
  for (const [side, start] of outline.slice(0, -1).entries()) {
    const end = outline[side + 1];
    const pointAlongSide = (fraction: number): Corner => [
      THREE.MathUtils.lerp(start[0], end[0], fraction),
      THREE.MathUtils.lerp(start[1], end[1], fraction),
    ];
    for (let segment = 0; segment < segmentsPerSide; segment++) {
      const left = pointAlongSide(segment / segmentsPerSide);
      const right = pointAlongSide((segment + 1) / segmentsPerSide);
      positions.push(...low(left), ...low(right), ...high(right));
      positions.push(...low(left), ...high(right), ...high(left));
    }
  }
  return surface(material, positions);
}

function coverOverPlan(
  material: THREE.Material,
  heightAt: HeightAt,
  segmentsPerSide: number,
) {
  const positions: number[] = [];
  const triangleIndex: number[] = [];
  const verticesPerRow = segmentsPerSide + 1;
  for (let row = 0; row <= segmentsPerSide; row++) {
    for (let column = 0; column <= segmentsPerSide; column++) {
      const along = row / segmentsPerSide;
      const across = column / segmentsPerSide;
      positions.push(xAt(along), heightAt(along, across), zAt(along, across));
      if (row === segmentsPerSide || column === segmentsPerSide) continue;
      const corner = row * verticesPerRow + column;
      const nextRow = corner + verticesPerRow;
      triangleIndex.push(corner, nextRow, nextRow + 1);
      triangleIndex.push(corner, nextRow + 1, corner + 1);
    }
  }
  const mesh = surface(material, positions);
  mesh.geometry.setIndex(triangleIndex);
  return mesh;
}

function skyReflectingPanes() {
  const lowestPane = GLASS_BASE + 1;
  const rowPitch = 2.6;
  const parts: Part[] = [];
  for (let column = 0; column < 14; column++) {
    const x = -LENGTH / 2 + 1.8 + column * 2.5;
    const highestPane = roofHeight(x / LENGTH + 0.5, 0) - 2.4;
    for (let row = 0; lowestPane + row * rowPitch < highestPane; row++) {
      const staysDark = (column * 2 + row * 3) % 5 < 2;
      if (staysDark) continue;
      parts.push(
        box(PANE, [1.5, 1.5, 0.3], [x, lowestPane + row * rowPitch, 0]),
      );
    }
  }
  return parts;
}

function brickWindows() {
  const xs = Array.from(
    { length: 12 },
    (_, column) => -LENGTH / 2 + 2.6 + column * 2.8,
  );
  return [2, 5, 8].flatMap((sillY) => windows([0.9, 1.3], xs, sillY, 0));
}

export function createElbphilharmonie(): THREE.Group {
  const brickTop = () => BRICK_HEIGHT;
  const plazaTop = () => GLASS_BASE;
  const plaza = wallsAroundPlan(PANE, BRICK_HEIGHT, plazaTop, FLAT_SEGMENTS);
  plaza.scale.set(0.96, 1, 0.96);
  plaza.position.z = -0.4;
  return mergeByMaterial([
    wallsAroundPlan(BRICK, 0, brickTop, FLAT_SEGMENTS),
    coverOverPlan(BRICK, brickTop, FLAT_SEGMENTS),
    plaza,
    wallsAroundPlan(GLASS, GLASS_BASE, roofHeight, CURVED_SEGMENTS),
    coverOverPlan(WHITE_ROOF, roofHeight, CURVED_SEGMENTS),
    ...skyReflectingPanes(),
    ...brickWindows(),
  ]);
}
