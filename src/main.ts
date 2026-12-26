import "./style.css";
import { openScene } from "./loading/openScene";
import { byId } from "./overlay/dom";

// Slower than this, the visitor is well into the CV and swapping it away would only disrupt.
const LOADING_LIMIT_MS = 20_000;

const MIN_SCREENS_SCROLLED_WHEN_READING = 0.25;

const loadingStatus = byId("scene-loading");
const viewButton = byId<HTMLButtonElement>("view-in-3d");
const planetIcon = viewButton.querySelector("svg")!;

void openScene({
  // Imported here so the CV doesn't wait for three.js and a failure in it, such as no WebGL, is caught.
  loadScene: async () => {
    const { sceneReady, revealScene } = await import("./script");
    await sceneReady;
    return revealScene;
  },
  indicateLoading: (loading) => {
    loadingStatus.replaceChildren(
      ...(loading ? [planetIcon.cloneNode(true), "Loading 3D view…"] : []),
    );
  },
  loadingLimitMs: LOADING_LIMIT_MS,
  isReadingCv: () =>
    window.scrollY > window.innerHeight * MIN_SCREENS_SCROLLED_WHEN_READING,
  offerScene: (revealScene) => {
    viewButton.addEventListener("click", revealScene, { once: true });
    viewButton.hidden = false;
    byId("view-status").textContent =
      "3D view ready. Use the View in 3D button to open it.";
  },
});
