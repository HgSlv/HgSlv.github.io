import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sections } from "../cv/cv";
import { createPanel } from "./panel";

describe("createPanel", () => {
  const removeCue = vi.fn();

  beforeEach(() => {
    const element = () => ({
      append: () => {},
      classList: { toggle: () => {} },
    });
    vi.stubGlobal("document", {
      createElement: element,
      getElementById: (id: string) =>
        id === "gesture-cue" ? { remove: removeCue } : element(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    removeCue.mockReset();
  });

  it("keeps the gesture cue on the intro and removes it at the first step", () => {
    const panel = createPanel(sections);
    panel.show(0, false);
    expect(removeCue).not.toHaveBeenCalled();
    panel.show(1, true);
    expect(removeCue).toHaveBeenCalled();
  });

  it("removes the gesture cue when a link opens a later section", () => {
    createPanel(sections).show(sections.length - 1, false);
    expect(removeCue).toHaveBeenCalled();
  });
});
