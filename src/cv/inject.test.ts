import { describe, expect, it } from "vitest";
import { FULL_CV_PLACEHOLDER, injectFullCv } from "./inject";

describe("injectFullCv", () => {
  it("replaces only the placeholder", () => {
    const html = `<div>${FULL_CV_PLACEHOLDER}</div><p>keep</p>`;
    expect(injectFullCv(html, "<b>$&cv</b>")).toBe(
      "<div><b>$&cv</b></div><p>keep</p>",
    );
  });

  it("throws when the placeholder is missing", () => {
    expect(() => injectFullCv("<div></div>", "cv")).toThrow(
      FULL_CV_PLACEHOLDER,
    );
  });
});
