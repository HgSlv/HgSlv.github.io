export interface Point {
  x: number;
  y: number;
}

export interface ClusterLayout {
  slots: Point[][];
  tags: Point[];
}

// Spaced to fit the longest label of each column on a phone.
export const COLUMN_XS = [-0.17, -0.03, 0.1];
export const ROW_PITCH = 0.023;
const TAG_LIFT = 0.015;

export function layoutCluster(groupSizes: readonly number[]): ClusterLayout {
  const longestColumnHeight = (Math.max(...groupSizes) - 1) * ROW_PITCH;
  const topRowY = longestColumnHeight / 2;
  return {
    slots: groupSizes.map((size, column) =>
      Array.from({ length: size }, (_, row) => ({
        x: COLUMN_XS[column],
        y: topRowY - row * ROW_PITCH,
      })),
    ),
    tags: groupSizes.map((_, column) => ({
      x: COLUMN_XS[column],
      y: topRowY + TAG_LIFT,
    })),
  };
}
