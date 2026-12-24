import { MathUtils, Vector3 } from "three";

// Mirrors SphereGeometry's UV mapping (longitude 0 on +x), the later turn that
// brings `facingLongitude` onto +z, and the polar flattening applied to y.
export function surfacePoint(
  latitudeDegrees: number,
  longitudeDegrees: number,
  radius: number,
  flattening: number,
  facingLongitudeDegrees: number,
): Vector3 {
  const latitude = MathUtils.degToRad(latitudeDegrees);
  const longitudeFromFacing = MathUtils.degToRad(
    longitudeDegrees - facingLongitudeDegrees,
  );
  const equatorial = radius * Math.cos(latitude);
  return new Vector3(
    equatorial * Math.sin(longitudeFromFacing),
    radius * (1 - flattening) * Math.sin(latitude),
    equatorial * Math.cos(longitudeFromFacing),
  );
}

// Outward normal of the flattened ellipsoid: the gradient of its equation.
export function surfaceNormal(
  point: Vector3,
  radius: number,
  flattening: number,
): Vector3 {
  const polarRadius = radius * (1 - flattening);
  return new Vector3(
    point.x / radius ** 2,
    point.y / polarRadius ** 2,
    point.z / radius ** 2,
  ).normalize();
}
