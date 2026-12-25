import type { Section } from "../cv/cv";
import { renderSection } from "../cv/render";
import { byId } from "./dom";

export interface Panel {
  show(index: number, announce: boolean): void;
}

function createDots(count: number, container: HTMLElement): HTMLElement[] {
  return Array.from({ length: count }, () => {
    const dot = document.createElement("span");
    container.append(dot);
    return dot;
  });
}

export function createPanel(sections: readonly Section[]): Panel {
  const body = byId("panel-body");
  const status = byId("panel-status");
  const cue = byId("gesture-cue");
  const dots = createDots(sections.length, byId("panel-dots"));

  return {
    show(index, announce) {
      body.innerHTML = renderSection(sections[index]);
      body.scrollTop = 0;
      dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
      // Anyone past the intro knows how to move on.
      if (index > 0) cue.remove();
      if (announce) {
        status.textContent = `${sections[index].heading}, ${index + 1} of ${sections.length}`;
      }
    },
  };
}
