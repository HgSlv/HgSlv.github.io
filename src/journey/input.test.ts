import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { startJourney, type JourneyOptions } from "./input";

describe("startJourney", () => {
  const listeners: Record<string, (event: object) => void> = {};
  const show = vi.fn();
  const text = {};
  const arrowRow = {};
  const panelBody = {
    scrollTop: 0,
    scrollHeight: 100,
    clientHeight: 100,
    contains: (node: unknown) => node === text,
  };
  const roll = (deltaY: number, target: object) =>
    listeners.wheel({ deltaY, target, preventDefault: () => {} });
  const press = (key: string) =>
    listeners.keydown({ key, preventDefault: () => {} });

  beforeEach(() => {
    vi.stubGlobal("window", {
      addEventListener: (type: string, listener: (event: object) => void) => {
        listeners[type] = listener;
      },
    });
    vi.stubGlobal("document", { activeElement: text });
    vi.stubGlobal("location", { hash: "#b" });
    vi.stubGlobal("history", { replaceState: () => {} });
    vi.stubGlobal("WheelEvent", { DOM_DELTA_LINE: 1 });
    const element = { addEventListener: () => {} };
    startJourney({
      ids: ["a", "b", "c"],
      canvas: element,
      panel: {
        contains: (node: unknown) => node === text || node === arrowRow,
      },
      panelBody,
      fullCv: { open: false },
      previousButton: element,
      nextButton: element,
      show,
    } as unknown as JourneyOptions);
    show.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    panelBody.scrollTop = 0;
    panelBody.scrollHeight = 100;
  });

  it("goes forward when the wheel rolls up over a card that fits", () => {
    roll(-50, text);
    expect(show).toHaveBeenLastCalledWith(2, true);
  });

  it("never changes section by wheel over a card with more text", () => {
    panelBody.scrollHeight = 150;
    panelBody.scrollTop = 50;
    roll(50, text);
    expect(show).not.toHaveBeenCalled();
  });

  it("scrolls the text when the wheel rolls over the arrow row", () => {
    panelBody.scrollHeight = 150;
    roll(50, arrowRow);
    expect(panelBody.scrollTop).toBe(50);
    expect(show).not.toHaveBeenCalled();
  });

  it("holds back Down, but not Right, while the focused text can scroll", () => {
    panelBody.scrollHeight = 150;
    press("ArrowDown");
    expect(show).not.toHaveBeenCalled();
    press("ArrowRight");
    expect(show).toHaveBeenLastCalledWith(2, true);
  });
});
