// The page ships as the plain CV; printing switches back to it.
export function showSceneLayout(): void {
  const root = document.documentElement;
  root.classList.remove("plain");
  window.addEventListener("beforeprint", () => root.classList.add("plain"));
  window.addEventListener("afterprint", () => root.classList.remove("plain"));
}
