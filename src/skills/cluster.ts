import * as THREE from "three";
import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { offsetFor, type Pose } from "../camera/tween";
import { cityStops } from "../places/places";
import type { Markers } from "../places/markers";
import { easeOut } from "./playback";
import { groupSkillsLatestJobFirst, jobTag, PROJECT_SKILL } from "./origins";
import { layoutCluster, type Point } from "./layout";
import { ACCENT_COLOR, HALO_COLOR, MUTED_COLOR } from "../theme";

const HALO_OPACITY = 0.7;
const NODE_RADIUS = 0.0025;
const HALO_RADIUS = 0.0033;
const MARK_RING = { inner: 0.004, outer: 0.0055 };
const SPHERE_SEGMENTS = 16;
const RING_SEGMENTS = 48;
// Floats on the line from the camera to Earth's centre, so it sits in the
// middle of the free area like Earth does.
const DISTANCE_FROM_EARTH = 1.7;
const SHOWN_IN = ["skills", "projects"];
const MARKED_IN = "projects";

export interface Cluster {
  show(sectionId: string): void;
  startGather(): void;
  update(cameraPose: Pose, gatherProgress: number): void;
}

interface Node {
  object: THREE.Group;
  slot: THREE.Vector3;
  cityPlace: string;
  mark?: THREE.Mesh;
}

function createLabel(className: string, text: string): CSS2DObject {
  const element = document.createElement("div");
  element.className = className;
  element.textContent = text;
  return new CSS2DObject(element);
}

const haloGeometry = new THREE.SphereGeometry(
  HALO_RADIUS,
  SPHERE_SEGMENTS,
  SPHERE_SEGMENTS,
);
const coreGeometry = new THREE.SphereGeometry(
  NODE_RADIUS,
  SPHERE_SEGMENTS,
  SPHERE_SEGMENTS,
);
const markGeometry = new THREE.RingGeometry(
  MARK_RING.inner,
  MARK_RING.outer,
  RING_SEGMENTS,
);
const haloMaterial = new THREE.MeshBasicMaterial({
  color: HALO_COLOR,
  transparent: true,
  opacity: HALO_OPACITY,
  depthWrite: false,
  // Only the far half draws, so the halo rings the node without dimming it.
  side: THREE.BackSide,
});
const accentMaterial = new THREE.MeshBasicMaterial({ color: ACCENT_COLOR });
const mutedMaterial = new THREE.MeshBasicMaterial({ color: MUTED_COLOR });

const toCamera = new THREE.Quaternion();
const toCameraAngles = new THREE.Euler(0, 0, 0, "YXZ");
const untilt = new THREE.Quaternion();

function createNodeBody(coreMaterial: THREE.Material): THREE.Mesh[] {
  return [
    new THREE.Mesh(haloGeometry, haloMaterial),
    new THREE.Mesh(coreGeometry, coreMaterial),
  ];
}

function createMark(): THREE.Mesh {
  const mark = new THREE.Mesh(markGeometry, accentMaterial);
  mark.visible = false;
  return mark;
}

function createNode(
  skill: string,
  slot: Point,
  jobId: string,
  isLatest: boolean,
): Node {
  const object = new THREE.Group();
  object.add(...createNodeBody(isLatest ? accentMaterial : mutedMaterial));
  const label = createLabel(
    isLatest ? "skill-label" : "skill-label earlier",
    skill,
  );
  label.center.set(0, 0.5);
  object.add(label);
  const node: Node = {
    object,
    slot: new THREE.Vector3(slot.x, slot.y, 0),
    cityPlace: cityStops[jobId].place,
  };
  if (skill === PROJECT_SKILL) {
    node.mark = createMark();
    object.add(node.mark);
  }
  object.position.copy(node.slot);
  return node;
}

function createNodes(group: THREE.Group): Node[] {
  const groups = groupSkillsLatestJobFirst();
  const layout = layoutCluster(groups.map(({ skills }) => skills.length));
  const nodes: Node[] = [];
  const tags: CSS2DObject[] = [];
  for (const [index, { jobId, skills }] of groups.entries()) {
    const isLatest = index === 0;
    for (const [slotIndex, skill] of skills.entries()) {
      nodes.push(
        createNode(skill, layout.slots[index][slotIndex], jobId, isLatest),
      );
    }
    const tag = createLabel(
      isLatest ? "skill-tag latest" : "skill-tag",
      jobTag(jobId),
    );
    tag.center.set(0, 1);
    tag.position.set(layout.tags[index].x, layout.tags[index].y, 0);
    tags.push(tag);
  }
  group.add(...nodes.map(({ object }) => object), ...tags);
  return nodes;
}

export function createCluster(
  carrier: THREE.Object3D,
  markers: Markers,
): Cluster {
  const group = new THREE.Group();
  group.visible = false;
  carrier.add(group);
  const nodes = createNodes(group);
  const cityStarts = new Map(
    nodes.map(({ cityPlace }) => [cityPlace, new THREE.Vector3()]),
  );
  let gathering = false;

  const settle = () => {
    gathering = false;
    for (const { object, slot } of nodes) object.position.copy(slot);
  };

  // The carrier is tilted and the camera is not, so the group undoes the tilt
  // to face the camera along the line through Earth's centre.
  const faceCamera = ({ azimuthDegrees, elevationDegrees }: Pose) => {
    toCameraAngles.set(
      THREE.MathUtils.degToRad(-elevationDegrees),
      THREE.MathUtils.degToRad(azimuthDegrees),
      0,
    );
    toCamera.setFromEuler(toCameraAngles);
    untilt.copy(carrier.quaternion).invert();
    group.quaternion.copy(untilt).multiply(toCamera);
    const { x, y, z } = offsetFor({
      distance: DISTANCE_FROM_EARTH,
      azimuthDegrees,
      elevationDegrees,
    });
    group.position.set(x, y, z).applyQuaternion(untilt);
  };

  const flyFromCities = (progress: number) => {
    group.updateWorldMatrix(true, false);
    for (const [place, start] of cityStarts) {
      start.copy(group.worldToLocal(markers.worldPositionOf(place)));
    }
    const eased = easeOut(progress);
    for (const { object, slot, cityPlace } of nodes) {
      const start = cityStarts.get(cityPlace);
      if (start) object.position.lerpVectors(start, slot, eased);
    }
  };

  return {
    show(sectionId) {
      settle();
      group.visible = SHOWN_IN.includes(sectionId);
      for (const { mark } of nodes) {
        if (mark) mark.visible = sectionId === MARKED_IN;
      }
    },
    startGather() {
      gathering = true;
    },
    update(cameraPose, gatherProgress) {
      if (!group.visible) return;
      faceCamera(cameraPose);
      if (!gathering) return;
      flyFromCities(gatherProgress);
      if (gatherProgress === 1) settle();
    },
  };
}
