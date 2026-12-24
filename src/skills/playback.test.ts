import { describe, expect, it } from "vitest";
import { sections } from "../cv/cv";
import { easeOut, shouldPlay } from "./playback";

const at = (id: string) => sections.findIndex((section) => section.id === id);

describe("shouldPlay", () => {
  it("rises when stepping into a job section from either side", () => {
    expect(shouldPlay(at("education"), at("moloni")).rise).toBe(true);
    expect(shouldPlay(at("skills"), at("epages")).rise).toBe(true);
  });

  it("does not rise in other sections", () => {
    expect(shouldPlay(at("moloni"), at("skills")).rise).toBe(false);
    expect(shouldPlay(at("intro"), at("education")).rise).toBe(false);
  });

  it("gathers when arriving at skills from an earlier section", () => {
    expect(shouldPlay(at("epages"), at("skills")).gather).toBe(true);
    expect(shouldPlay(at("intro"), at("skills")).gather).toBe(true);
  });

  it("does not gather when arriving at skills from a later section or elsewhere", () => {
    expect(shouldPlay(at("projects"), at("skills")).gather).toBe(false);
    expect(shouldPlay(at("skills"), at("projects")).gather).toBe(false);
  });

  it("plays nothing on the initial load, even on a job section or skills", () => {
    for (const id of ["moloni", "epages", "skills"]) {
      expect(shouldPlay(undefined, at(id))).toEqual({
        rise: false,
        gather: false,
      });
    }
  });
});

describe("easeOut", () => {
  it("runs from 0 to 1, fast at first", () => {
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
    expect(easeOut(0.5)).toBeGreaterThan(0.5);
  });
});
