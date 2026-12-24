import { describe, expect, it } from "vitest";
import snapshotJson from "../../static/satellites.json?raw";
import {
  ARTIFICIAL_SATELLITES,
  EARTH,
  MOON,
  PLANETS,
  satelliteOrbitSpeed,
} from "./bodies";
import { catalogNumberOf, type OrbitRow } from "./swarm";

describe("PLANETS", () => {
  it("includes Earth, which the camera follows", () => {
    expect(PLANETS).toContain(EARTH);
  });
});

describe("Earth's satellites", () => {
  it("keep the Moon above Earth's surface at its closest", () => {
    expect(MOON.semiMajorAxis * (1 - MOON.eccentricity)).toBeGreaterThan(
      EARTH.radius,
    );
  });

  it("orbit more slowly the farther out they are (Kepler's third law)", () => {
    const period = (radius: number) =>
      (2 * Math.PI) / satelliteOrbitSpeed(radius);
    expect(period(4) / period(1)).toBeCloseTo(8);
  });

  it("finds every modelled satellite in the snapshot", () => {
    const { satellites } = JSON.parse(snapshotJson) as {
      satellites: OrbitRow[];
    };
    const catalogNumbers = satellites.map(catalogNumberOf);
    for (const { catalogNumber } of ARTIFICIAL_SATELLITES) {
      expect(catalogNumbers).toContain(catalogNumber);
    }
  });
});
