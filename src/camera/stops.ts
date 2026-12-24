import type { Offset } from "./tween";

// A `portraitDistance` backs off further when the free area is taller than wide.
export type Framing =
  | { fill: number; distance?: never; portraitDistance?: never }
  | { distance: number; portraitDistance?: number; fill?: never };

export type Stop = Framing & {
  azimuthDegrees: number;
  elevationDegrees: number;
  // The point the camera orbits, from Earth's centre; Earth's centre if absent.
  aim?: Offset;
};

// `fill` is the fraction of the free area's smaller angular extent that Earth's
// disc covers. These are starting values for tuning by eye.
export const stops: Readonly<Record<string, Stop>> = {
  intro: { fill: 0.45, azimuthDegrees: 0, elevationDegrees: 0 },
  // Close enough for the skill cluster, which floats 1.7 in front of Earth's centre.
  skills: {
    distance: 2.4,
    portraitDistance: 3.4,
    azimuthDegrees: -30,
    elevationDegrees: 10,
  },
  projects: {
    distance: 2.4,
    portraitDistance: 3.4,
    azimuthDegrees: 30,
    elevationDegrees: 10,
  },
  // Past the Moon's orbit, toward the Sun; the galaxy fades in before it settles.
  more: { distance: 420, azimuthDegrees: 0, elevationDegrees: 25 },
};
