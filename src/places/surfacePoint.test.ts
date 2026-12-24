import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { surfacePoint, surfaceNormal } from "./surfacePoint";

const RADIUS = 0.6371;
const FLATTENING = 1 / 298.25;
const FACING = 15;
const at = (latitude: number, longitude: number) =>
  surfacePoint(latitude, longitude, RADIUS, FLATTENING, FACING);

describe("surfacePoint", () => {
  it("puts the facing longitude on +z", () => {
    const point = at(0, 15);
    expect(point.x).toBeCloseTo(0);
    expect(point.z).toBeCloseTo(RADIUS);
  });

  it("puts the north pole on +y, flattened", () => {
    const point = at(90, 0);
    expect(point.x).toBeCloseTo(0);
    expect(point.y).toBeCloseTo(RADIUS * (1 - FLATTENING));
    expect(point.z).toBeCloseTo(0);
  });

  // Longitude increases eastward, which is toward +x as seen from +z.
  it("puts longitude 105 on +x", () => {
    const point = at(0, 105);
    expect(point.x).toBeCloseTo(RADIUS);
    expect(point.z).toBeCloseTo(0);
  });

  it("lies on the flattened ellipsoid", () => {
    const { x, y, z } = at(41.3, -7.74);
    const polar = RADIUS * (1 - FLATTENING);
    expect(
      x ** 2 / RADIUS ** 2 + y ** 2 / polar ** 2 + z ** 2 / RADIUS ** 2,
    ).toBeCloseTo(1);
  });

  it("matches a SphereGeometry vertex after the facing turn", () => {
    const geometry = new THREE.SphereGeometry(RADIUS, 64, 64);
    geometry.scale(1, 1 - FLATTENING, 1);
    geometry.rotateY(-Math.PI / 2 - THREE.MathUtils.degToRad(FACING));
    const expected = at(0, 135); // on the 64-segment grid
    const position = geometry.getAttribute("position");
    const distances = Array.from({ length: position.count }, (_, index) =>
      new THREE.Vector3()
        .fromBufferAttribute(position, index)
        .distanceTo(expected),
    );
    expect(Math.min(...distances)).toBeLessThan(1e-6);
  });
});

describe("surfaceNormal", () => {
  it("is a unit vector that leans poleward of the radius, as on a flattened globe", () => {
    const point = at(53.55, 9.99);
    const normal = surfaceNormal(point, RADIUS, FLATTENING);
    expect(normal.length()).toBeCloseTo(1);
    expect(normal.dot(point)).toBeGreaterThan(0);
    expect(normal.y - point.clone().normalize().y).toBeGreaterThan(1e-3);
  });
});
