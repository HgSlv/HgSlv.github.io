import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import type { Markers } from "../places/markers";

const STAGGER_SECONDS = 0.3;

export interface Rise {
  play(placeName: string, skills: readonly string[]): void;
}

export function createRise(markers: Markers): Rise {
  return {
    play(placeName, skills) {
      for (const [index, skill] of skills.entries()) {
        // The renderer owns the outer element's transform, so the animation
        // lives on the inner one.
        const label = document.createElement("div");
        label.className = "skill-label rise";
        label.textContent = skill;
        label.style.animationDelay = `${index * STAGGER_SECONDS}s`;
        const object = new CSS2DObject(document.createElement("div"));
        object.element.append(label);
        object.center.set(0, 0.5);
        const remove = () => object.removeFromParent();
        // Stepping away hides the marker, which cancels rather than ends it.
        label.addEventListener("animationend", remove);
        label.addEventListener("animationcancel", remove);
        markers.attach(placeName, object);
      }
    },
  };
}
