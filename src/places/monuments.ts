import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { HALO_COLOR } from "../theme";
import { radialGradientTexture } from "../radialGradientTexture";
import { GROUND_DECAL, type Markers } from "./markers";
import { createElbphilharmonie } from "./elbphilharmonie";
import { createKilianskirche } from "./kilianskirche";
import { createMateusPalace } from "./mateusPalace";

const SHADOW_OPACITY = 0.3;
const SHADOW_TO_FOOTPRINT_RATIO = 1.35;

interface Piece {
  source: string | (() => THREE.Object3D);
  longestSide: number;
  offset?: { right: number; towardViewer: number };
}

const MONUMENTS: Readonly<Record<string, readonly Piece[]>> = {
  "vila-real": [{ source: createMateusPalace, longestSide: 0.055 }],
  lisbon: [{ source: "models/belem-tower.glb", longestSide: 0.05 }],
  hamburg: [
    { source: createElbphilharmonie, longestSide: 0.068 },
    {
      source: "models/cargo-ship.glb",
      longestSide: 0.035,
      offset: { right: 0.018, towardViewer: 0.032 },
    },
  ],
  heilbronn: [{ source: createKilianskirche, longestSide: 0.072 }],
};

export interface Monuments {
  faceCamera(placeName: string, camera: THREE.Camera): void;
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

async function loadSource(source: Piece["source"]): Promise<THREE.Object3D> {
  if (typeof source === "function") return source();
  return (await loader.loadAsync(source)).scene;
}

function createPiece(
  object: THREE.Object3D,
  { longestSide, offset }: Piece,
): THREE.Group {
  const bounds = new THREE.Box3().setFromObject(object);
  const { x: centreX } = bounds.getCenter(new THREE.Vector3());
  const middleOfBackEdge = new THREE.Vector3(
    centreX,
    bounds.min.y,
    bounds.min.z,
  );
  object.position.copy(middleOfBackEdge).negate();
  const extent = bounds.getSize(new THREE.Vector3());
  const piece = new THREE.Group().add(object);
  piece.scale.setScalar(longestSide / Math.max(...extent.toArray()));
  piece.position.set(offset?.right ?? 0, 0, offset?.towardViewer ?? 0);
  return piece;
}

// Fades to black, not to transparent: an alpha map is read from its colour.
const SHADOW_FADE = [
  [0, "#fff"],
  [0.7, "#b3b3b3"],
  [1, "#000"],
] as const;

function createContactShadow(standing: THREE.Object3D): THREE.Mesh {
  const footprint = new THREE.Box3().setFromObject(standing);
  const centre = footprint.getCenter(new THREE.Vector3());
  const size = footprint.getSize(new THREE.Vector3());
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      color: HALO_COLOR,
      alphaMap: radialGradientTexture(64, SHADOW_FADE),
      opacity: SHADOW_OPACITY,
      ...GROUND_DECAL,
    }),
  );
  shadow.position.set(centre.x, centre.y, 0);
  shadow.scale.set(
    size.x * SHADOW_TO_FOOTPRINT_RATIO,
    size.y * SHADOW_TO_FOOTPRINT_RATIO,
    1,
  );
  return shadow;
}

// Out of the ground is +z on a marker but +y in a model, hence the quarter turn.
async function createMonument(pieces: readonly Piece[]) {
  const objects = await Promise.all(
    pieces.map(({ source }) => loadSource(source)),
  );
  const standing = new THREE.Group();
  standing.add(
    ...objects.map((object, index) => createPiece(object, pieces[index])),
  );
  const bounds = new THREE.Box3().setFromObject(standing);
  standing.position.x = -bounds.getCenter(new THREE.Vector3()).x;
  standing.rotation.x = Math.PI / 2;
  standing.updateMatrixWorld(true);
  return new THREE.Group().add(createContactShadow(standing), standing);
}

const markerTurn = new THREE.Quaternion();
const screenUp = new THREE.Vector3();

export function createMonuments(markers: Markers): Monuments {
  const facings = new Map<string, THREE.Group>();
  for (const [placeName, pieces] of Object.entries(MONUMENTS)) {
    createMonument(pieces)
      .then((facing) => {
        facings.set(placeName, facing);
        markers.replaceRing(placeName, facing);
      })
      .catch((error: unknown) => {
        console.error(`The ${placeName} monument failed to load`, error);
      });
  }
  return {
    faceCamera(placeName, camera) {
      const facing = facings.get(placeName);
      if (!facing?.parent) return;
      facing.parent.getWorldQuaternion(markerTurn).invert();
      screenUp.copy(camera.up).applyQuaternion(markerTurn).setZ(0);
      facing.rotation.z = Math.atan2(-screenUp.x, screenUp.y);
    },
  };
}
