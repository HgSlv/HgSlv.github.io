import { describe, expect, it } from "vitest";
import { createFastForward } from "./fastForward";

const SECONDS_PER_TURN = 12;

describe("createFastForward", () => {
  it("counts a turn each time its seconds have passed", () => {
    expect(createFastForward(SECONDS_PER_TURN).advance(18, true)).toBeCloseTo(
      1.5,
    );
  });

  it.each([
    ["back to the last turn", 15, 1],
    ["on to the next turn", 21, 2],
  ])("settles %s when that is nearer", (_, ranFor, settled) => {
    const fastForward = createFastForward(SECONDS_PER_TURN);
    fastForward.advance(ranFor, true);
    fastForward.advance(0.7, false);
    expect(fastForward.advance(5, false)).toBeCloseTo(settled);
    expect(fastForward.advance(5, false)).toBeCloseTo(settled);
  });

  it("runs on from where it skipped to", () => {
    const fastForward = createFastForward(SECONDS_PER_TURN);
    fastForward.skipTo(-0.25);
    expect(fastForward.advance(6, true)).toBeCloseTo(0.25);
  });

  it("leaves without a jump, and picks up from where it is when run again", () => {
    const fastForward = createFastForward(SECONDS_PER_TURN);
    const ran = fastForward.advance(3, true);
    expect(fastForward.advance(0, false)).toBeCloseTo(ran);
    const halfSettled = fastForward.advance(0.75, false);
    expect(fastForward.advance(0, true)).toBeCloseTo(halfSettled);
    fastForward.advance(SECONDS_PER_TURN, true);
    expect(fastForward.advance(5, false)).toBeCloseTo(1);
  });
});
