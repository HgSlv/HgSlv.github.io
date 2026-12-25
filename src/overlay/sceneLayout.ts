import { byId } from "./dom";

// The page ships as the plain CV; printing switches back to it.
export function showSceneLayout(start: () => void): void {
  const root = document.documentElement;
  const viewButton = byId("view-in-3d");
  // The panel has no size until the plain layout is gone, so the scene starts after it.
  const change = () => {
    // Focus would be lost with the CV or the button; a visible button was just clicked.
    const moveFocus =
      !viewButton.hidden || byId("full-cv").contains(document.activeElement);
    viewButton.hidden = true;
    root.classList.remove("plain");
    window.addEventListener("beforeprint", () => root.classList.add("plain"));
    window.addEventListener("afterprint", () => root.classList.remove("plain"));
    start();
    byId("view-status").textContent =
      "3D view shown. The Full CV button has the text version.";
    if (moveFocus) byId("panel-body").focus();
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
