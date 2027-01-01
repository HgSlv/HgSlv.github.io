import type { Section } from "../cv/cv";
import { renderSection } from "../cv/render";
import { canScroll } from "../journey/input";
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
  const previous = byId("previous-section");
  const next = byId("next-section");
  const cue = byId("gesture-cue");
  const dots = createDots(sections.length, byId("panel-dots"));

  // Shows a line under the text while more of it follows.
  const markMore = () => body.classList.toggle("more", canScroll(body, 1));
  body.addEventListener("scroll", markMore);
  window.addEventListener("resize", markMore);

  return {
    show(index, announce) {
      body.innerHTML = renderSection(sections[index]);
      body.scrollTop = 0;
      markMore();
      dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
      // Not disabled: that would drop the focus of whoever just pressed it.
      previous.ariaDisabled = String(index === 0);
      next.ariaDisabled = String(index === sections.length - 1);
      // Anyone past the intro knows how to move on.
      if (index > 0) cue.remove();
      if (announce) {
        status.textContent = `${sections[index].heading}, ${index + 1} of ${sections.length}`;
      }
    },
  };
}
