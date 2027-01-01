import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sections } from "../cv/cv";
import { createPanel } from "./panel";

describe("createPanel", () => {
  const removeCue = vi.fn();
  const previous = { ariaDisabled: "" };
  const next = { ariaDisabled: "" };
  const body = {
    scrollTop: 0,
    scrollHeight: 100,
    clientHeight: 100,
    classList: { toggle: vi.fn() },
    addEventListener: vi.fn<(type: string, listener: () => void) => void>(),
  };

  beforeEach(() => {
    const stubElement = () => ({
      append: () => {},
      classList: { toggle: () => {} },
    });
    vi.stubGlobal("window", { addEventListener: () => {} });
    vi.stubGlobal("document", {
      createElement: stubElement,
      getElementById: (id: string) =>
        ({
          "panel-body": body,
          "gesture-cue": { remove: removeCue },
          "previous-section": previous,
          "next-section": next,
        })[id] ?? stubElement(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    removeCue.mockReset();
    body.scrollHeight = 100;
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

  it("marks the text as continuing until it is scrolled to the end", () => {
    const { toggle } = body.classList;
    const panel = createPanel(sections);
    panel.show(0, false);
    expect(toggle).toHaveBeenLastCalledWith("text-continues", false);
    body.scrollHeight = 150;
    panel.show(1, false);
    expect(toggle).toHaveBeenLastCalledWith("text-continues", true);
    body.scrollTop = 50;
    const [event, onScroll] = body.addEventListener.mock.lastCall!;
    expect(event).toBe("scroll");
    onScroll();
    expect(toggle).toHaveBeenLastCalledWith("text-continues", false);
  });

  it.each([
    ["first", 0, "true", "false"],
    ["second", 1, "false", "false"],
    ["last", sections.length - 1, "false", "true"],
  ])(
    "turns off only the arrow that leads nowhere on the %s section",
    (_, index, previousDisabled, nextDisabled) => {
      createPanel(sections).show(index, false);
      expect(previous.ariaDisabled).toBe(previousDisabled);
      expect(next.ariaDisabled).toBe(nextDisabled);
    },
  );
});
