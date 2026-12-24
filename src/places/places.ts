export interface Place {
  latitudeDegrees: number;
  longitudeDegrees: number;
}

export interface CityStop {
  place: string;
  distanceToMonument: number;
}

export const places: Readonly<Record<string, Place>> = {
  "vila-real": { latitudeDegrees: 41.3, longitudeDegrees: -7.74 },
  lisbon: { latitudeDegrees: 38.72, longitudeDegrees: -9.14 },
  hamburg: { latitudeDegrees: 53.55, longitudeDegrees: 9.99 },
  heilbronn: { latitudeDegrees: 49.14, longitudeDegrees: 9.22 },
};

// Keyed by section id.
export const cityStops: Readonly<Record<string, CityStop>> = {
  education: { place: "vila-real", distanceToMonument: 0.35 },
  moloni: { place: "lisbon", distanceToMonument: 0.35 },
  epages: { place: "hamburg", distanceToMonument: 0.45 },
  intersport: { place: "heilbronn", distanceToMonument: 0.45 },
};
