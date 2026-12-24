import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Y is up, facades face +z, and units are arbitrary: each monument is scaled to size.
export type Size = [width: number, height: number, depth: number];
export type At = [x: number, y: number, z: number];
export type Part = THREE.Mesh<THREE.BufferGeometry, THREE.Material>;

const matte = (color: number) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true });
const ROOF = matte(0xb4553a);
const WINDOW = matte(0x2b3038);
export const WALL = matte(0xd8ccb4);
export const GRANITE = matte(0x6a625b);
export const SANDSTONE = matte(0xcdae82);
export const LEDGE = matte(0xa98d68);
export const BRICK = matte(0x7d3a2b);
export const GLASS = matte(0x4f7088);
export const PANE = matte(0xa3bfce);
export const WHITE_ROOF = matte(0xe4e8ea);

const WINDOW_DEPTH = 0.3;
const OCTAGON_SIDES = 8;

function standOn(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  [x, y, z]: At,
  height: number,
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y + height / 2, z);
  return mesh;
}

export function box(material: THREE.Material, size: Size, at: At) {
  return standOn(new THREE.BoxGeometry(...size), material, at, size[1]);
}

export function cone(
  material: THREE.Material,
  radius: number,
  height: number,
  at: At,
) {
  return standOn(
    new THREE.ConeGeometry(radius, height, OCTAGON_SIDES),
    material,
    at,
    height,
  );
}

export function octagon(
  material: THREE.Material,
  radius: number,
  height: number,
  at: At,
) {
  const geometry = new THREE.CylinderGeometry(
    radius,
    radius,
    height,
    OCTAGON_SIDES,
  );
  geometry.rotateY(Math.PI / OCTAGON_SIDES);
  return standOn(geometry, material, at, height);
}

export function surface(material: THREE.Material, positions: number[]) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  return new THREE.Mesh(geometry, material);
}

export function roof(
  [width, rise, depth]: Size,
  hipLength: number,
  [x, y, z]: At,
) {
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  const halfRidge = halfWidth - hipLength;
  const frontLeft = [-halfWidth, 0, halfDepth];
  const frontRight = [halfWidth, 0, halfDepth];
  const backRight = [halfWidth, 0, -halfDepth];
  const backLeft = [-halfWidth, 0, -halfDepth];
  const ridgeLeft = [-halfRidge, rise, 0];
  const ridgeRight = [halfRidge, rise, 0];
  const triangles = [
    [frontLeft, frontRight, ridgeRight],
    [frontLeft, ridgeRight, ridgeLeft],
    [frontRight, backRight, ridgeRight],
    [backRight, backLeft, ridgeLeft],
    [backRight, ridgeLeft, ridgeRight],
    [backLeft, frontLeft, ridgeLeft],
  ];
  const mesh = surface(ROOF, triangles.flat(2));
  mesh.position.set(x, y, z);
  return mesh;
}

export function roofWithRidgeFrontToBack(...sideways: Parameters<typeof roof>) {
  const mesh = roof(...sideways);
  mesh.rotation.y = Math.PI / 2;
  return mesh;
}

export function windows(
  [width, height]: [number, number],
  xs: readonly number[],
  sillY: number,
  wallZ: number,
) {
  return xs.map((x) =>
    box(
      WINDOW,
      [width, height, WINDOW_DEPTH],
      [x, sillY, wallZ + WINDOW_DEPTH / 2],
    ),
  );
}

// Merging needs matching attributes, and flat shading reads only positions.
function geometryInPlace(part: Part): THREE.BufferGeometry {
  const { geometry } = part;
  geometry.deleteAttribute("normal");
  geometry.deleteAttribute("uv");
  if (!geometry.index) {
    const count = geometry.getAttribute("position").count;
    geometry.setIndex(Array.from({ length: count }, (_, vertex) => vertex));
  }
  part.updateMatrix();
  return geometry.applyMatrix4(part.matrix);
}

// Every mesh costs a draw call, which adds up on a phone.
export function mergeByMaterial(parts: readonly Part[]): THREE.Group {
  const byMaterial = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const part of parts) {
    const geometries = byMaterial.get(part.material) ?? [];
    byMaterial.set(part.material, [...geometries, geometryInPlace(part)]);
  }
  const building = new THREE.Group();
  for (const [material, geometries] of byMaterial) {
    building.add(new THREE.Mesh(mergeGeometries(geometries), material));
  }
  return building;
}
