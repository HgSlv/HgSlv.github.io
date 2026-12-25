export interface Opening {
  // Resolves, once the scene can be shown, to the function that shows it.
  load: () => Promise<() => void>;
  indicate: (loading: boolean) => void;
  limitMs: number;
  // Someone reading the CV is offered the scene instead of having the CV swapped away.
  isReading: () => boolean;
  offer: (reveal: () => void) => void;
}

// The CV is already on the page, so a load that fails or overruns just leaves it there.
export async function openScene(opening: Opening): Promise<void> {
  const { load, indicate, limitMs, isReading, offer } = opening;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const overrun = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`not ready after ${limitMs} ms`)),
      limitMs,
    );
  });
  indicate(true);
  try {
    const reveal = await Promise.race([load(), overrun]);
    if (isReading()) offer(reveal);
    else reveal();
  } catch (error) {
    console.warn("Keeping the plain CV: the 3D view did not load.", error);
  } finally {
    clearTimeout(timer);
    indicate(false);
  }
}
