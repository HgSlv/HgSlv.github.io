import { describe, expect, it } from "vitest";
import { sections } from "../cv/cv";
import { cityStops, places } from "../places/places";
import { stops } from "./stops";

describe("stops", () => {
  it("gives every section a stop or a city stop, never both", () => {
    for (const { id } of sections) {
      expect([id in stops, id in cityStops].filter(Boolean)).toHaveLength(1);
    }
  });

  it("names only existing sections and places in city stops", () => {
    const ids = sections.map(({ id }) => id);
    for (const [id, { place }] of Object.entries(cityStops)) {
      expect(ids).toContain(id);
      expect(places).toHaveProperty(place);
    }
  });
});
