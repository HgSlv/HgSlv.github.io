import "./style.css";
import { openScene } from "./loading/openScene";
import { byId } from "./overlay/dom";

// Slower than this, the visitor is well into the CV and swapping it away would only disrupt.
const LOADING_LIMIT_MS = 20_000;

const status = byId("scene-loading");

void openScene({
  // Imported here so the CV and the status don't wait for three.js, and so
  // any failure in it, such as WebGL being unavailable, is caught.
  load: async () => {
    const { sceneReady, revealScene } = await import("./script");
    await sceneReady;
    return revealScene;
  },
  indicate: (loading) => {
    status.textContent = loading ? "Loading 3D view…" : "";
  },
  limitMs: LOADING_LIMIT_MS,
});
