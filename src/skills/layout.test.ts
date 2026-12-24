import { describe, expect, it } from "vitest";
import { COLUMN_XS, layoutCluster, ROW_PITCH } from "./layout";
import { groupSkillsLatestJobFirst } from "./origins";

const sizes = groupSkillsLatestJobFirst().map(({ skills }) => skills.length);
const { slots, tags } = layoutCluster(sizes);

describe("layoutCluster", () => {
  it("has a column for every job", () => {
    expect(COLUMN_XS).toHaveLength(sizes.length);
  });

  it("gives each group the slots it asked for", () => {
    expect(slots.map((group) => group.length)).toEqual(sizes);
  });

  it("puts each job in its own column, left to right", () => {
    const columns = slots.map((group) => new Set(group.map(({ x }) => x)));
    expect(columns.every(({ size }) => size === 1)).toBe(true);
    const xs = columns.map(([x]) => x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
  });

  it("starts the columns on one row and keeps rows a pitch apart", () => {
    for (const group of slots) {
      expect(group[0].y).toBe(slots[0][0].y);
      for (const [row, slot] of group.slice(1).entries()) {
        expect(group[row].y - slot.y).toBeCloseTo(ROW_PITCH);
      }
    }
  });

  it("centres the longest column vertically", () => {
    const longest = slots.reduce((a, b) => (b.length > a.length ? b : a));
    expect(longest[0].y + (longest.at(-1)?.y ?? NaN)).toBeCloseTo(0);
  });

  it("puts one tag above each column", () => {
    expect(tags).toHaveLength(sizes.length);
    for (const [index, tag] of tags.entries()) {
      expect(tag.x).toBe(slots[index][0].x);
      expect(tag.y).toBeGreaterThan(slots[index][0].y);
    }
  });
});
