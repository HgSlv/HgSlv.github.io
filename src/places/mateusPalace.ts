import * as THREE from "three";
import {
  box,
  cone,
  GRANITE,
  mergeByMaterial,
  roof,
  roofWithRidgeFrontToBack,
  WALL,
  windows,
  type At,
  type Size,
} from "./toyParts";

const CORNICE_HEIGHT = 0.8;
const CORNICE_OVERHANG = 0.8;

function pinnacle(at: At) {
  return cone(GRANITE, 0.9, 3, at);
}

function wallWithCornice([width, height, depth]: Size, [x, y, z]: At) {
  return [
    box(WALL, [width, height, depth], [x, y, z]),
    box(
      GRANITE,
      [width + CORNICE_OVERHANG, CORNICE_HEIGHT, depth + CORNICE_OVERHANG],
      [x, y + height, z],
    ),
  ];
}

function wing(side: -1 | 1) {
  const x = side * 15;
  const front = 14.5;
  return [
    ...wallWithCornice([8, 13, 10], [x, 0, 9.5]),
    roofWithRidgeFrontToBack([10.8, 4, 8.8], 3.5, [x, 13.8, 9.5]),
    ...[-3.6, 3.6].flatMap((edge) => [
      box(GRANITE, [0.8, 13, 0.8], [x + edge, 0, front]),
      pinnacle([x + edge, 13.8, front - 0.4]),
    ]),
    ...windows([2, 3.5], [x - 1.7, x + 1.7], 1.5, front),
    ...windows([2, 3.5], [x - 1.7, x + 1.7], 7.5, front),
  ];
}

function centralBlock() {
  const front = 4.5;
  const bays = [-9, -4.5, 4.5, 9];
  return [
    ...wallWithCornice([30, 15, 9], [0, 0, 0]),
    roof([30.8, 4.5, 9.8], 4.5, [0, 15.8, 0]),
    ...windows([2, 3.5], bays, 2, front),
    ...windows([2, 3.5], bays, 9, front),
  ];
}

function pedimentedEntranceWithDoubleStair() {
  const doubleStair = [0, 1, 2, 3].flatMap((step) =>
    [-1, 1].map((side) =>
      box(GRANITE, [1.4, 4 - step, 3], [side * (3.7 + step * 1.4), 0, 6.2]),
    ),
  );
  return [
    box(GRANITE, [6, 5, 3], [0, 0, 6.2]),
    ...doubleStair,
    box(WALL, [6.5, 17, 1.2], [0, 0, 4.6]),
    ...windows([2.4, 5], [0], 5, 5.2),
    ...windows([2, 3], [0], 12, 5.2),
    box(GRANITE, [7.3, 0.8, 1.8], [0, 17, 4.6]),
    box(WALL, [3.8, 2.6, 1.2], [0, 17.8, 4.6]),
    box(GRANITE, [4.4, 0.7, 1.6], [0, 20.4, 4.6]),
    pinnacle([0, 21.1, 4.6]),
    pinnacle([-3, 17.8, 4.6]),
    pinnacle([3, 17.8, 4.6]),
  ];
}

function chapel() {
  const x = 24;
  return [
    ...wallWithCornice([7, 14, 9], [x, 0, 0]),
    roofWithRidgeFrontToBack([9.8, 4, 7.8], 0, [x, 14.8, 0]),
    ...windows([2.4, 5], [x], 0, 4.5),
    ...windows([1.8, 3], [x], 8, 4.5),
    box(WALL, [3, 8, 3], [x, 14.8, 0]),
    box(GRANITE, [3.6, 0.7, 3.6], [x, 22.8, 0]),
    cone(GRANITE, 2, 6, [x, 23.5, 0]),
  ];
}

export function createMateusPalace(): THREE.Group {
  return mergeByMaterial([
    ...centralBlock(),
    ...wing(-1),
    ...wing(1),
    ...pedimentedEntranceWithDoubleStair(),
    ...chapel(),
  ]);
}
