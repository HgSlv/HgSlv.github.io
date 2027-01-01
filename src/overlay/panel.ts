import type { Section } from "../cv/cv";
import { renderSection } from "../cv/render";
import { byId, canScroll } from "./dom";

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

  const markWhetherTextContinues = () =>
    body.classList.toggle("text-continues", canScroll(body, 1));
  body.addEventListener("scroll", markWhetherTextContinues);
  window.addEventListener("resize", markWhetherTextContinues);

  return {
    show(index, announce) {
      body.innerHTML = renderSection(sections[index]);
      body.scrollTop = 0;
      markWhetherTextContinues();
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
