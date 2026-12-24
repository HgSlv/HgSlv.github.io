import { describe, expect, it } from "vitest";
import { contactLinks, sections } from "./cv";

describe("sections", () => {
  it("lists the sections in order", () => {
    const ids = sections.map(({ id }) => id);
    expect(ids).toEqual([
      "intro",
      "education",
      "moloni",
      "epages",
      "intersport",
      "skills",
      "projects",
      "more",
    ]);
  });
});

describe("contactLinks", () => {
  it("omits email and PDF until they are set", () => {
    expect(contactLinks({}).map(({ label }) => label)).toEqual([
      "LinkedIn",
      "GitHub",
    ]);
  });

  it("adds email and PDF when set", () => {
    const labels = contactLinks({ email: "a@b.c", pdf: "cv.pdf" }).map(
      ({ label }) => label,
    );
    expect(labels).toEqual(["LinkedIn", "GitHub", "Email", "PDF"]);
  });
});
