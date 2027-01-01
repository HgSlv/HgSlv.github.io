import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { skyRotation, solarHoursAt } from "./timeOfDay";

describe("solarHoursAt", () => {
  it("is an hour ahead of UTC over central Europe", () => {
    const now = new Date("2027-01-01T11:30:00Z");
    expect(solarHoursAt(now, 15)).toBeCloseTo(12.5);
  });
});

describe("skyRotation", () => {
  // From Europe, which faces the camera on +z, east is +x and west is -x.
  it("carries the Sun from noon to sunset in the west, then behind Earth", () => {
    const sunAfter = (earthTurns: number) =>
      new THREE.Vector3(0, 0, 1).applyQuaternion(
        skyRotation(earthTurns, 23.44, new THREE.Quaternion()),
      );
    expect(sunAfter(0.25).x).toBeLessThan(-0.9);
    expect(sunAfter(0.5).z).toBeCloseTo(-1);
    expect(sunAfter(0.75).x).toBeGreaterThan(0.9);
  });

  it("leaves Earth's own axis in place", () => {
    const pole = new THREE.Vector3(0, 1, 0).applyAxisAngle(
      new THREE.Vector3(0, 0, 1),
      THREE.MathUtils.degToRad(23.44),
    );
    const turned = pole
      .clone()
      .applyQuaternion(skyRotation(0.3, 23.44, new THREE.Quaternion()));
    expect(turned.distanceTo(pole)).toBeCloseTo(0);
  });
});
