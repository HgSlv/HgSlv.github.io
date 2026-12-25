import { byId } from "./dom";

// The page ships as the plain CV; printing switches back to it.
export function showSceneLayout(start: () => void): void {
  const root = document.documentElement;
  // The panel has no size until the plain layout is gone, so the scene starts after it.
  const change = () => {
    const focusWasInCv = byId("full-cv").contains(document.activeElement);
    root.classList.remove("plain");
    window.addEventListener("beforeprint", () => root.classList.add("plain"));
    window.addEventListener("afterprint", () => root.classList.remove("plain"));
    start();
    byId("view-status").textContent =
      "3D view shown. The Full CV button has the text version.";
    // The CV is now a closed dialog, so focus left in it would be lost.
    if (focusWasInCv) byId("open-full-cv").focus();
  };
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (reducedMotion || !("startViewTransition" in document)) change();
  else {
    // In a hidden tab the browser skips the fade and rejects this; the switch still happens.
    document.startViewTransition(change).ready.catch(() => {});
  }
}
