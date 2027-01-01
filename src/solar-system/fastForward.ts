import { MathUtils } from "three";

const SETTLE_SECONDS = 1.5;

export interface FastForward {
  skipTo(turnsAhead: number): void;
  advance(elapsedSeconds: number, running: boolean): number;
}

/** Counts the turns it gets ahead while running, then eases to the nearest whole one, where everything is as it was. */
export function createFastForward(secondsPerTurn: number): FastForward {
  let turnsAhead = 0;
  let settling: { from: number; to: number; elapsed: number } | null = null;

  return {
    skipTo(newTurnsAhead) {
      settling = null;
      turnsAhead = newTurnsAhead;
    },
    advance(elapsedSeconds, running) {
      if (running) {
        settling = null;
        turnsAhead += elapsedSeconds / secondsPerTurn;
        return turnsAhead;
      }
      settling ??= { from: turnsAhead, to: Math.round(turnsAhead), elapsed: 0 };
      settling.elapsed += elapsedSeconds;
      const progress = MathUtils.smoothstep(
        settling.elapsed,
        0,
        SETTLE_SECONDS,
      );
      turnsAhead = MathUtils.lerp(settling.from, settling.to, progress);
      return turnsAhead;
    },
  };
}
