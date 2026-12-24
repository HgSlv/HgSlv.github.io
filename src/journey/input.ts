import {
  clampStep,
  createWheelGesture,
  hashFor,
  indexFromHash,
  keyToDelta,
  swipeToDelta,
} from "./stepper";

const WHEEL_LINE_PIXELS = 33;

export interface JourneyOptions {
  ids: readonly string[];
  canvas: HTMLElement;
  panelBody: HTMLElement;
  fullCv: HTMLDialogElement;
  show: (index: number, announce: boolean) => void;
}

function canScroll(element: HTMLElement, direction: number): boolean {
  const maxScrollTop = element.scrollHeight - element.clientHeight;
  return direction < 0
    ? element.scrollTop > 0
    : element.scrollTop < maxScrollTop - 1;
}

function wheelPixels(event: WheelEvent): number {
  return event.deltaMode === WheelEvent.DOM_DELTA_LINE
    ? event.deltaY * WHEEL_LINE_PIXELS
    : event.deltaY;
}

export function startJourney(options: JourneyOptions): void {
  const { ids, canvas, panelBody, fullCv, show } = options;
  let index = indexFromHash(location.hash, ids);

  const moveTo = (next: number) => {
    if (next === index) return;
    index = next;
    history.replaceState(null, "", hashFor(index, ids));
    show(index, true);
  };
  const step = (delta: number) => moveTo(clampStep(index, delta, ids.length));

  const bodyScrolls = (target: EventTarget | null, direction: number) =>
    target instanceof Node &&
    panelBody.contains(target) &&
    canScroll(panelBody, direction);

  const gesture = createWheelGesture(() => performance.now());
  window.addEventListener(
    "wheel",
    (event) => {
      if (fullCv.open || event.ctrlKey) return;
      if (bodyScrolls(event.target, event.deltaY)) return;
      event.preventDefault();
      step(gesture(wheelPixels(event)));
    },
    { passive: false },
  );

  window.addEventListener("keydown", (event) => {
    if (fullCv.open || event.ctrlKey || event.altKey || event.metaKey) return;
    const delta = keyToDelta(event.key);
    if (delta === 0 || bodyScrolls(document.activeElement, delta)) return;
    event.preventDefault();
    step(delta);
  });

  let touchStart: { x: number; y: number } | null = null;
  canvas.addEventListener(
    "touchstart",
    ({ touches }) => {
      touchStart =
        touches.length === 1
          ? { x: touches[0].clientX, y: touches[0].clientY }
          : null;
    },
    { passive: true },
  );
  canvas.addEventListener("touchend", ({ changedTouches }) => {
    if (!touchStart) return;
    const end = changedTouches[0];
    step(swipeToDelta(end.clientX - touchStart.x, end.clientY - touchStart.y));
    touchStart = null;
  });

  window.addEventListener("hashchange", () =>
    moveTo(indexFromHash(location.hash, ids)),
  );

  show(index, false);
}
