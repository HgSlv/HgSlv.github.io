import { sections } from "../cv/cv";
import { origins } from "./origins";

export interface Playback {
  rise: boolean;
  gather: boolean;
}

const ids = sections.map(({ id }) => id);
const jobIds = new Set(Object.values(origins));

// Rise and gather celebrate arriving somewhere new; a deep link has no
// journey behind it, so it plays nothing.
export function shouldPlay(
  previousIndex: number | undefined,
  nextIndex: number,
): Playback {
  if (previousIndex === undefined || previousIndex === nextIndex) {
    return { rise: false, gather: false };
  }
  return {
    rise: jobIds.has(ids[nextIndex]),
    gather: ids[nextIndex] === "skills" && previousIndex < nextIndex,
  };
}

export function easeOut(progress: number): number {
  return 1 - (1 - progress) ** 3;
}
