import "./style.css";
import { openScene } from "./loading/openScene";
import { byId } from "./overlay/dom";

// Slower than this, the visitor is well into the CV and swapping it away would only disrupt.
const LOADING_LIMIT_MS = 20_000;

// Scrolled further than this share of the screen counts as reading; a nudge does not.
const READING_SCROLL = 0.25;

const status = byId("scene-loading");
const viewButton = byId<HTMLButtonElement>("view-in-3d");
const planet = viewButton.querySelector("svg")!;

void openScene({
  // Imported here so the CV and the status don't wait for three.js, and so
  // any failure in it, such as WebGL being unavailable, is caught.
  load: async () => {
    const { sceneReady, revealScene } = await import("./script");
    await sceneReady;
    return revealScene;
  },
  indicate: (loading) => {
    status.replaceChildren(
      ...(loading ? [planet.cloneNode(true), "Loading 3D view…"] : []),
    );
  },
  limitMs: LOADING_LIMIT_MS,
  isReading: () => window.scrollY > window.innerHeight * READING_SCROLL,
  offer: (reveal) => {
    viewButton.addEventListener("click", reveal, { once: true });
    viewButton.hidden = false;
    byId("view-status").textContent =
      "3D view ready. Use the View in 3D button to open it.";
  },
});
