import { byId, prefersReducedMotion } from "./dom";

// The page ships as the plain CV; printing switches back to it.
export function showSceneLayout(startScene: () => void): void {
  const root = document.documentElement;
  const viewButton = byId("view-in-3d");
  // The panel has no size until the plain layout is gone, so the scene starts after it.
  const switchToScene = () => {
    const viewButtonWasClicked = !viewButton.hidden;
    const focusWasInCv = byId("full-cv").contains(document.activeElement);
    viewButton.hidden = true;
    root.classList.remove("plain");
    window.addEventListener("beforeprint", () => root.classList.add("plain"));
    window.addEventListener("afterprint", () => root.classList.remove("plain"));
    startScene();
    byId("view-status").textContent =
      "3D view shown. The Full CV button has the text version.";
    const focusWasLost = viewButtonWasClicked || focusWasInCv;
    if (focusWasLost) byId("panel-body").focus();
  };
  if (prefersReducedMotion() || !("startViewTransition" in document)) {
    switchToScene();
  } else {
    // In a hidden tab the browser skips the fade and rejects this; the switch still happens.
    document.startViewTransition(switchToScene).ready.catch(() => {});
  }
}
