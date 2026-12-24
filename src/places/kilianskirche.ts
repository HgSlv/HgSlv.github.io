import * as THREE from "three";
import {
  box,
  cone,
  LEDGE,
  mergeByMaterial,
  octagon,
  roof,
  SANDSTONE,
  windows,
  type Part,
} from "./toyParts";

const TOWER_X = -13;
const SHAFT_HEIGHT = 24;
const LEDGE_HEIGHT = 0.8;
const LEDGE_OVERHANG = 1;
const TOWER_STAGES = [
  { radius: 3.8, height: 7 },
  { radius: 3, height: 6 },
  { radius: 2.2, height: 4 },
];

function octagonStagesOnLedges() {
  const parts: Part[] = [];
  let stageBase = SHAFT_HEIGHT;
  for (const { radius, height } of TOWER_STAGES) {
    parts.push(
      octagon(LEDGE, radius + LEDGE_OVERHANG, LEDGE_HEIGHT, [
        TOWER_X,
        stageBase,
        0,
      ]),
      octagon(SANDSTONE, radius, height, [
        TOWER_X,
        stageBase + LEDGE_HEIGHT,
        0,
      ]),
      ...windows(
        [radius * 0.45, height * 0.55],
        [TOWER_X],
        stageBase + LEDGE_HEIGHT + height * 0.2,
        radius * Math.cos(Math.PI / 8),
      ),
    );
    stageBase += LEDGE_HEIGHT + height;
  }
  return [...parts, cone(LEDGE, 2.6, 4, [TOWER_X, stageBase, 0])];
}

function tower() {
  return [
    box(SANDSTONE, [9, SHAFT_HEIGHT, 9], [TOWER_X, 0, 0]),
    box(LEDGE, [9.8, LEDGE_HEIGHT, 9.8], [TOWER_X, 12, 0]),
    box(LEDGE, [9.8, LEDGE_HEIGHT, 9.8], [TOWER_X, SHAFT_HEIGHT - 0.4, 0]),
    ...windows([1.5, 5], [TOWER_X - 1.8, TOWER_X + 1.8], 15.5, 4.5),
    ...octagonStagesOnLedges(),
  ];
}

function nave() {
  return [
    box(SANDSTONE, [26, 11, 11], [4.5, 0, 0]),
    box(LEDGE, [26.6, 0.6, 11.8], [4.5, 11, 0]),
    roof([26.8, 5.5, 12.2], 0, [4.5, 11.6, 0]),
    ...windows([1.8, 6], [-4.5, 1.5, 7.5, 13.5], 2.5, 5.5),
  ];
}

// Heilbronn's church, seen from the south, so its west tower is on the left.
export function createKilianskirche(): THREE.Group {
  return mergeByMaterial([...nave(), ...tower()]);
}
