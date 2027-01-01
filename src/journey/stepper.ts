const WHEEL_STEP_THRESHOLD = 40;
const WHEEL_QUIET_MS = 200;
const SWIPE_MIN_DISTANCE = 50;

export function clampStep(index: number, delta: number, count: number): number {
  return Math.min(Math.max(index + delta, 0), count - 1);
}

// Rolling up moves forward. One gesture is one step: trackpad inertia keeps the lock alive until the wheel goes quiet.
export function createWheelGesture(
  now: () => number,
): (deltaY: number) => number {
  let travelled = 0;
  let locked = false;
  let lastEventAt = -Infinity;

  return (deltaY) => {
    const time = now();
    if (time - lastEventAt >= WHEEL_QUIET_MS) {
      travelled = 0;
      locked = false;
    }
    lastEventAt = time;
    if (locked) return 0;
    travelled += deltaY;
    if (Math.abs(travelled) < WHEEL_STEP_THRESHOLD) return 0;
    locked = true;
    return -Math.sign(travelled);
  };
}

export function keyToDelta(key: string): number {
  if (["ArrowLeft", "ArrowUp", "PageUp"].includes(key)) return -1;
  if (["ArrowRight", "ArrowDown", "PageDown"].includes(key)) return 1;
  return 0;
}

// Swiping up moves forward, like rolling the wheel up.
export function swipeToDelta(dx: number, dy: number): number {
  if (Math.abs(dy) <= SWIPE_MIN_DISTANCE || Math.abs(dy) <= Math.abs(dx)) {
    return 0;
  }
  return dy < 0 ? 1 : -1;
}

export function indexFromHash(hash: string, ids: readonly string[]): number {
  return Math.max(ids.indexOf(hash.replace(/^#/, "")), 0);
}

export function hashFor(index: number, ids: readonly string[]): string {
  return `#${ids[index]}`;
}
