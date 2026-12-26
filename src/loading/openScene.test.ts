import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openScene, type RevealScene } from "./openScene";

const LIMIT_MS = 1000;

describe("openScene", () => {
  const revealScene = vi.fn();
  const indicateLoading = vi.fn();
  const offerScene = vi.fn();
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
    vi.resetAllMocks();
    vi.restoreAllMocks();
  });

  function open(): Promise<void> {
    const loadScene = () =>
      new Promise<RevealScene>((resolve, reject) => {
        finishLoading = () => resolve(revealScene);
        failLoading = reject;
      });
    return openScene({
      loadScene,
      indicateLoading,
      loadingLimitMs: LIMIT_MS,
      isReadingCv: () => reading,
      offerScene,
    });
  }

  it("indicates loading and shows nothing until the scene is ready", async () => {
    const opened = open();
    await vi.advanceTimersByTimeAsync(LIMIT_MS - 1);
    expect(indicateLoading.mock.calls).toEqual([[true]]);
    expect(revealScene).not.toHaveBeenCalled();

    finishLoading();
    await opened;
    expect(revealScene).toHaveBeenCalledOnce();
    expect(offerScene).not.toHaveBeenCalled();
    expect(indicateLoading).toHaveBeenLastCalledWith(false);
  });

  it("offers the scene to someone who is reading by the time it is ready", async () => {
    const opened = open();
    reading = true;
    finishLoading();
    await opened;
    expect(offerScene.mock.calls).toEqual([[revealScene]]);
    expect(revealScene).not.toHaveBeenCalled();
    expect(indicateLoading).toHaveBeenLastCalledWith(false);
  });

  it("keeps the CV when loading fails", async () => {
    const opened = open();
    failLoading(new Error("no texture"));
    await opened;
    expect(revealScene).not.toHaveBeenCalled();
    expect(offerScene).not.toHaveBeenCalled();
    expect(indicateLoading).toHaveBeenLastCalledWith(false);
  });

  it("keeps the CV when loading overruns, even if it finishes later", async () => {
    const opened = open();
    await vi.advanceTimersByTimeAsync(LIMIT_MS);
    await opened;
    expect(indicateLoading).toHaveBeenLastCalledWith(false);

    finishLoading();
    await vi.runAllTimersAsync();
    expect(offerScene).not.toHaveBeenCalled();
    expect(revealScene).not.toHaveBeenCalled();
  });
});
