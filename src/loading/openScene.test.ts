import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openScene } from "./openScene";

const LIMIT_MS = 1000;

describe("openScene", () => {
  const reveal = vi.fn();
  const indicate = vi.fn();
  const offer = vi.fn();
  let reading: boolean;
  let finishLoading: () => void;
  let failLoading: (error: Error) => void;

  beforeEach(() => {
    vi.useFakeTimers();
    reading = false;
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    reveal.mockReset();
    indicate.mockReset();
    offer.mockReset();
  });

  function open(): Promise<void> {
    const load = () =>
      new Promise<() => void>((resolve, reject) => {
        finishLoading = () => resolve(reveal);
        failLoading = reject;
      });
    return openScene({
      load,
      indicate,
      limitMs: LIMIT_MS,
      isReading: () => reading,
      offer,
    });
  }

  it("indicates loading and shows nothing until the scene is ready", async () => {
    const opened = open();
    await vi.advanceTimersByTimeAsync(LIMIT_MS - 1);
    expect(indicate.mock.calls).toEqual([[true]]);
    expect(reveal).not.toHaveBeenCalled();

    finishLoading();
    await opened;
    expect(reveal).toHaveBeenCalledOnce();
    expect(offer).not.toHaveBeenCalled();
    expect(indicate).toHaveBeenLastCalledWith(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("offers the scene to someone who is reading by the time it is ready", async () => {
    const opened = open();
    reading = true;
    finishLoading();
    await opened;
    expect(offer.mock.calls).toEqual([[reveal]]);
    expect(reveal).not.toHaveBeenCalled();
    expect(indicate).toHaveBeenLastCalledWith(false);
  });

  it("keeps the CV when loading fails", async () => {
    reading = true;
    const opened = open();
    failLoading(new Error("no texture"));
    await opened;
    expect(reveal).not.toHaveBeenCalled();
    expect(offer).not.toHaveBeenCalled();
    expect(indicate).toHaveBeenLastCalledWith(false);
  });

  it("keeps the CV when loading overruns, even if it finishes later", async () => {
    reading = true;
    const opened = open();
    await vi.advanceTimersByTimeAsync(LIMIT_MS);
    await opened;
    expect(indicate).toHaveBeenLastCalledWith(false);

    finishLoading();
    await vi.runAllTimersAsync();
    expect(offer).not.toHaveBeenCalled();
    expect(reveal).not.toHaveBeenCalled();
  });
});
