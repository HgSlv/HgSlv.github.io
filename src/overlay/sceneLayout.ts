// The page ships as the plain CV; printing switches back to it.
export function showSceneLayout(start: () => void): void {
  const root = document.documentElement;
  // The panel has no size until the plain layout is gone, so the scene starts after it.
  const change = () => {
    root.classList.remove("plain");
    window.addEventListener("beforeprint", () => root.classList.add("plain"));
    window.addEventListener("afterprint", () => root.classList.remove("plain"));
    start();
  };
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (reducedMotion || !("startViewTransition" in document)) change();
  else document.startViewTransition(change);
}
