export function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`#${id} is missing from the page`);
  return element as T;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function canScroll(element: HTMLElement, direction: number): boolean {
  const maxScrollTop = element.scrollHeight - element.clientHeight;
  return direction < 0
    ? element.scrollTop > 0
    : element.scrollTop < maxScrollTop - 1;
}
