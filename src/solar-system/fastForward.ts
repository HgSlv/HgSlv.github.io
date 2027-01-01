import { MathUtils } from "three";

const SETTLE_SECONDS = 1.5;

export interface FastForward {
  skipTo(turnsAhead: number): void;
  // Returns how many turns it is ahead.
  advance(elapsedSeconds: number, running: boolean): number;
}

/** Counts turns while running, then eases to the nearest whole one, where everything is as it was. */
export function createFastForward(turnSeconds: number): FastForward {
  let ahead = 0;
  let settling: { from: number; to: number; elapsed: number } | null = null;

  return {
    skipTo(turnsAhead) {
      settling = null;
      ahead = turnsAhead;
    },
    advance(elapsedSeconds, running) {
      if (running) {
        settling = null;
        ahead += elapsedSeconds / turnSeconds;
        return ahead;
      }
      settling ??= { from: ahead, to: Math.round(ahead), elapsed: 0 };
      settling.elapsed += elapsedSeconds;
      const progress = MathUtils.smoothstep(
        settling.elapsed,
        0,
        SETTLE_SECONDS,
      );
      ahead = MathUtils.lerp(settling.from, settling.to, progress);
      return ahead;
    },
  };
}
