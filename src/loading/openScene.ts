export type RevealScene = () => void;

export interface Opening {
  loadScene: () => Promise<RevealScene>;
  indicateLoading: (loading: boolean) => void;
  loadingLimitMs: number;
  // Someone reading the CV is offered the scene instead of having the CV swapped away.
  isReadingCv: () => boolean;
  offerScene: (revealScene: RevealScene) => void;
}

// The CV is already on the page, so a load that fails or overruns just leaves it there.
export async function openScene(opening: Opening): Promise<void> {
  const {
    loadScene,
    indicateLoading,
    loadingLimitMs,
    isReadingCv,
    offerScene,
  } = opening;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const overrun = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`not ready after ${loadingLimitMs} ms`)),
      loadingLimitMs,
    );
  });
  indicateLoading(true);
  try {
    const revealScene = await Promise.race([loadScene(), overrun]);
    if (isReadingCv()) offerScene(revealScene);
    else revealScene();
  } catch (error) {
    console.warn("Keeping the plain CV: the 3D view did not load.", error);
  } finally {
    clearTimeout(timer);
    indicateLoading(false);
  }
}
