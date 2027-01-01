import { describe, expect, it } from "vitest";
import {
  clampStep,
  createWheelGesture,
  hashFor,
  indexFromHash,
  keyToDelta,
  swipeToDelta,
} from "./stepper";

describe("clampStep", () => {
  it("moves by one and clamps at both ends", () => {
    expect(clampStep(2, 1, 7)).toBe(3);
    expect(clampStep(2, -1, 7)).toBe(1);
    expect(clampStep(0, -1, 7)).toBe(0);
    expect(clampStep(6, 1, 7)).toBe(6);
  });
});

describe("createWheelGesture", () => {
  function burst(
    gesture: (deltaY: number) => number,
    startMs: number,
    deltaY: number,
    clock: { time: number },
  ): number {
    let steps = 0;
    for (let i = 0; i < 15; i++) {
      clock.time = startMs + i * 16;
      steps += gesture(deltaY);
    }
    return steps;
  }

  it("turns a burst of small deltas into exactly one step", () => {
    const clock = { time: 0 };
    const gesture = createWheelGesture(() => clock.time);
    expect(burst(gesture, 0, -5, clock)).toBe(1);
  });

  it("steps again after the wheel has been quiet", () => {
    const clock = { time: 0 };
    const gesture = createWheelGesture(() => clock.time);
    burst(gesture, 0, -5, clock);
    expect(burst(gesture, 1000, -5, clock)).toBe(1);
  });

  it("goes back when rolled down", () => {
    const clock = { time: 0 };
    const gesture = createWheelGesture(() => clock.time);
    expect(burst(gesture, 0, 5, clock)).toBe(-1);
  });

  it("ignores a burst that never reaches the threshold", () => {
    const clock = { time: 0 };
    const gesture = createWheelGesture(() => clock.time);
    expect(gesture(10)).toBe(0);
    clock.time = 1000;
    expect(gesture(10)).toBe(0);
  });
});

describe("keyToDelta", () => {
  it("maps the navigation keys and ignores others", () => {
    expect(keyToDelta("ArrowLeft")).toBe(-1);
    expect(keyToDelta("ArrowRight")).toBe(1);
    expect(keyToDelta("ArrowUp")).toBe(-1);
    expect(keyToDelta("PageUp")).toBe(-1);
    expect(keyToDelta("ArrowDown")).toBe(1);
    expect(keyToDelta("PageDown")).toBe(1);
    expect(keyToDelta(" ")).toBe(0);
    expect(keyToDelta("Home")).toBe(0);
  });
});

describe("swipeToDelta", () => {
  it("steps on long mostly-vertical swipes only", () => {
    expect(swipeToDelta(0, -80)).toBe(1);
    expect(swipeToDelta(0, 80)).toBe(-1);
    expect(swipeToDelta(0, -30)).toBe(0);
    expect(swipeToDelta(100, -80)).toBe(0);
  });
});

describe("hash", () => {
  const ids = ["intro", "education", "moloni"];

  it("round-trips every id", () => {
    ids.forEach((_, index) => {
      expect(indexFromHash(hashFor(index, ids), ids)).toBe(index);
    });
  });

  it("falls back to the first section", () => {
    expect(indexFromHash("", ids)).toBe(0);
    expect(indexFromHash("#nope", ids)).toBe(0);
  });
});
