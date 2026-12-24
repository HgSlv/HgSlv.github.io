import * as THREE from "three";
import { EARTH } from "../solar-system/bodies";
import { EUROPE_AND_AFRICA_LONGITUDE } from "../solar-system/solarSystem";
import { places, type Place } from "./places";
import { surfaceNormal, surfacePoint } from "./surfacePoint";
import { ACCENT_COLOR, HALO_COLOR } from "../theme";

const HALO_OPACITY = 0.5;
const LIFT_ABOVE_SURFACE = 0.003;
const RING = { inner: 0.012, outer: 0.016 };
const HALO = { inner: 0.01, outer: 0.018 };
const RING_SEGMENTS = 48;
const FACING_SURFACE = new THREE.Vector3(0, 0, 1);
const RING_NAME = "ring";
// The offset keeps shapes that lie on the ground from flickering against it.
export const GROUND_DECAL = {
  transparent: true,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -2,
  polygonOffsetUnits: -2,
} as const;

export interface Markers {
  show(placeName: string | null): void;
  worldPositionOf(placeName: string): THREE.Vector3;
  // Children ride on the marker, so they follow the spinning Earth.
  attach(placeName: string, object: THREE.Object3D): void;
  // The ring is the fallback until a monument stands in for it.
  replaceRing(placeName: string, monument: THREE.Object3D): void;
}

// Transparent so the ring sorts after, and draws over, the halo.
function createRing(
  { inner, outer }: { inner: number; outer: number },
  color: number,
  opacity: number,
  renderOrder: number,
): THREE.Mesh {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(inner, outer, RING_SEGMENTS),
    new THREE.MeshBasicMaterial({
      color,
      opacity,
      ...GROUND_DECAL,
    }),
  );
  ring.renderOrder = renderOrder;
  return ring;
}

function createMarker(place: Place): THREE.Group {
  const { radius, flattening } = EARTH;
  const point = surfacePoint(
    place.latitudeDegrees,
    place.longitudeDegrees,
    radius,
    flattening,
    EUROPE_AND_AFRICA_LONGITUDE,
  );
  const normal = surfaceNormal(point, radius, flattening);
  const ring = new THREE.Group().add(
    createRing(HALO, HALO_COLOR, HALO_OPACITY, 0),
    createRing(RING, ACCENT_COLOR, 1, 1),
  );
  ring.name = RING_NAME;
  const marker = new THREE.Group().add(ring);
  marker.position.copy(point).addScaledVector(normal, LIFT_ABOVE_SURFACE);
  marker.quaternion.setFromUnitVectors(FACING_SURFACE, normal);
  marker.visible = false;
  return marker;
}

export function createMarkers(earth: THREE.Mesh): Markers {
  const markers = new Map(
    Object.entries(places).map(([name, place]) => [name, createMarker(place)]),
  );
  earth.add(...markers.values());
  const markerAt = (placeName: string) => {
    const marker = markers.get(placeName);
    if (!marker) throw new Error(`Unknown place: ${placeName}`);
    return marker;
  };
  return {
    show(placeName) {
      for (const [name, marker] of markers) marker.visible = name === placeName;
    },
    worldPositionOf: (placeName) =>
      markerAt(placeName).getWorldPosition(new THREE.Vector3()),
    attach: (placeName, object) => markerAt(placeName).add(object),
    replaceRing(placeName, monument) {
      const marker = markerAt(placeName);
      const ring = marker.getObjectByName(RING_NAME);
      if (ring) ring.visible = false;
      marker.add(monument);
    },
  };
}
