import { describe, expect, it } from "vitest";
import type { Stop } from "./stops";
import {
  centreOffset,
  distanceFor,
  durationFor,
  EARTH_CENTRE,
  interpolateAim,
  freeArea,
  interpolatePose,
  normaliseDegrees,
  offsetFor,
  poseOf,
  type Pose,
  type Rect,
} from "./tween";

const pose = (distance: number, azimuthDegrees = 0, elevationDegrees = 0) => ({
  distance,
  azimuthDegrees,
  elevationDegrees,
});

const desktop = { width: 1440, height: 900 };
const desktopPanel: Rect = { left: 24, top: 24, right: 528, bottom: 700 };
const phone = { width: 390, height: 844 };
const phoneSheet: Rect = { left: 0, top: 530, right: 390, bottom: 844 };

describe("interpolatePose", () => {
  const from = pose(1, 20, 0);
  const to = pose(100, 60, 30);

  it("returns the endpoints exactly", () => {
    expect(interpolatePose(from, to, 0)).toEqual(from);
    expect(interpolatePose(from, to, 1).distance).toBeCloseTo(100);
    expect(interpolatePose(from, to, 1).azimuthDegrees).toBeCloseTo(60);
    expect(interpolatePose(from, to, 1).elevationDegrees).toBeCloseTo(30);
  });

  it("interpolates distance in log space", () => {
    expect(interpolatePose(pose(1), pose(100), 0.5).distance).toBeCloseTo(10);
  });

  it("takes the short way round the azimuth", () => {
    const halfway = interpolatePose(pose(5, 350), pose(5, 10), 0.5);
    expect(normaliseDegrees(halfway.azimuthDegrees)).toBeCloseTo(0);
  });

  it("normalises a captured azimuth of 540 to 180", () => {
    expect(interpolatePose(pose(5, 540), pose(5, 180), 0).azimuthDegrees).toBe(
      180,
    );
    expect(normaliseDegrees(540)).toBe(180);
  });
});

describe("durationFor", () => {
  it("scales with the zoom ratio and clamps", () => {
    expect(durationFor(pose(8), pose(3), false)).toBeCloseTo(1.4, 1);
    expect(durationFor(pose(3), pose(120), false)).toBe(2.4);
  });

  it("has a floor for angle-only moves", () => {
    expect(durationFor(pose(8, 0), pose(8, 90), false)).toBe(0.9);
  });

  it("is zero with reduced motion", () => {
    expect(durationFor(pose(8), pose(120), true)).toBe(0);
  });
});

describe("freeArea", () => {
  it("is right of the panel on desktop and above the sheet on phones", () => {
    expect(freeArea(desktop, desktopPanel).left).toBe(528);
    expect(freeArea(phone, phoneSheet).bottom).toBe(530);
  });
});

describe("distanceFor", () => {
  const smallerAngularSide = (viewport: typeof desktop, panelBox: Rect) => {
    const free = freeArea(viewport, panelBox);
    const side = Math.min(free.right - free.left, free.bottom - free.top);
    return 2 * Math.atan((Math.tan(Math.PI / 12) * side) / viewport.height);
  };
  const earthAngularDiameter = (distance: number) =>
    2 * Math.asin(0.6371 / distance);

  it.each([
    ["desktop", desktop, desktopPanel],
    ["phone", phone, phoneSheet],
  ])("fits Earth to the fill on %s", (_name, viewport, panelBox) => {
    const stop: Stop = { fill: 0.8, azimuthDegrees: 0, elevationDegrees: 0 };
    const diameter = earthAngularDiameter(
      distanceFor(stop, viewport, panelBox),
    );
    const limit = smallerAngularSide(viewport, panelBox) * 0.8;
    expect(diameter).toBeLessThanOrEqual(limit + 1e-9);
    expect(diameter).toBeGreaterThan(limit * 0.99);
  });

  it("passes a fixed distance through", () => {
    const stop: Stop = {
      distance: 120,
      azimuthDegrees: 0,
      elevationDegrees: 25,
    };
    expect(distanceFor(stop, phone, phoneSheet)).toBe(120);
  });

  it("backs off to the portrait distance only when the free area is tall", () => {
    const stop: Stop = {
      distance: 2,
      portraitDistance: 3,
      azimuthDegrees: 0,
      elevationDegrees: 0,
    };
    expect(distanceFor(stop, desktop, desktopPanel)).toBe(2);
    expect(distanceFor(stop, phone, phoneSheet)).toBe(3);
  });
});

describe("centreOffset", () => {
  it("shifts only horizontally on desktop", () => {
    const { x, y } = centreOffset(desktop, desktopPanel);
    expect(x).toBeGreaterThan(0);
    expect(y).toBe(0);
  });

  it("shifts only vertically on phones", () => {
    const { x, y } = centreOffset(phone, phoneSheet);
    expect(x).toBe(0);
    expect(y).toBeLessThan(0);
  });
});

describe("offsetFor and poseOf", () => {
  it("round-trip a pose", () => {
    const original: Pose = pose(12, 40, 25);
    const back = poseOf(offsetFor(original));
    expect(back.distance).toBeCloseTo(12);
    expect(back.azimuthDegrees).toBeCloseTo(40);
    expect(back.elevationDegrees).toBeCloseTo(25);
  });

  it("puts a zero pose on the +z axis", () => {
    const { x, y, z } = offsetFor(pose(8));
    expect([x, y, z]).toEqual([0, 0, 8]);
  });
});

describe("interpolateAim", () => {
  const city = { x: 0.3, y: 0.5, z: 0.2 };

  it("moves from Earth's centre to the city and back", () => {
    expect(interpolateAim(EARTH_CENTRE, city, 0)).toEqual(EARTH_CENTRE);
    expect(interpolateAim(EARTH_CENTRE, city, 1)).toEqual(city);
    expect(interpolateAim(city, EARTH_CENTRE, 1)).toEqual(EARTH_CENTRE);
  });

  it("is halfway at the middle of the move", () => {
    const middle = interpolateAim(EARTH_CENTRE, city, 0.5);
    expect(middle.x).toBeCloseTo(0.15);
    expect(middle.y).toBeCloseTo(0.25);
    expect(middle.z).toBeCloseTo(0.1);
  });
});
