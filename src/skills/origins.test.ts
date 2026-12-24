import { describe, expect, it } from "vitest";
import {
  groupSkillsLatestJobFirst,
  jobTag,
  origins,
  PROJECT_SKILL,
  skillNames,
} from "./origins";

describe("origins", () => {
  it("gives a skill to the latest job that names it", () => {
    expect(origins.TypeScript).toBe("intersport");
    expect(origins.MySQL).toBe("moloni");
  });

  it("matches whole names, so Preact does not count as React", () => {
    expect(origins.Preact).toBe("intersport");
    expect(origins.React).toBe("epages");
  });

  it("marks a skill that exists", () => {
    expect(skillNames()).toContain(PROJECT_SKILL);
  });
});

describe("groupSkillsLatestJobFirst", () => {
  it("lists the latest job first, covering every skill once", () => {
    const groups = groupSkillsLatestJobFirst();
    expect(groups.map(({ jobId }) => jobId)).toEqual([
      "intersport",
      "epages",
      "moloni",
    ]);
    expect(groups.flatMap(({ skills }) => skills).sort()).toEqual(
      skillNames().sort(),
    );
  });
});

describe("jobTag", () => {
  it("puts the company above its period", () => {
    expect(jobTag("intersport")).toBe("INTERSPORT Digital\n2024–present");
  });
});
