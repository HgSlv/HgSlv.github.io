import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openScene } from "./openScene";

const LIMIT_MS = 1000;

describe("openScene", () => {
  const reveal = vi.fn();
  const indicate = vi.fn();
  let finishLoading: () => void;
  let failLoading: (error: Error) => void;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    reveal.mockReset();
    indicate.mockReset();
  });

  function open(): Promise<void> {
    const load = () =>
      new Promise<() => void>((resolve, reject) => {
        finishLoading = () => resolve(reveal);
        failLoading = reject;
      });
    return openScene({ load, indicate, limitMs: LIMIT_MS });
  }

  it("indicates loading and shows nothing until the scene is ready", async () => {
    const opened = open();
    await vi.advanceTimersByTimeAsync(LIMIT_MS - 1);
    expect(indicate.mock.calls).toEqual([[true]]);
    expect(reveal).not.toHaveBeenCalled();

    finishLoading();
    await opened;
    expect(reveal).toHaveBeenCalledOnce();
    expect(indicate).toHaveBeenLastCalledWith(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps the CV when loading fails", async () => {
    const opened = open();
    failLoading(new Error("no texture"));
    await opened;
    expect(reveal).not.toHaveBeenCalled();
    expect(indicate).toHaveBeenLastCalledWith(false);
  });

  it("keeps the CV when loading overruns, even if it finishes later", async () => {
    const opened = open();
    await vi.advanceTimersByTimeAsync(LIMIT_MS);
    await opened;
    expect(indicate).toHaveBeenLastCalledWith(false);

    finishLoading();
    await vi.runAllTimersAsync();
    expect(reveal).not.toHaveBeenCalled();
  });
});
