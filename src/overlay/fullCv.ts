import { byId } from "./dom";

// A modal <dialog> returns focus to its opener when it closes.
export function setUpFullCv(): HTMLDialogElement {
  const dialog = byId<HTMLDialogElement>("full-cv");
  const open = () => dialog.showModal();
  byId("open-full-cv").addEventListener("click", open);
  byId("skip-to-full-cv").addEventListener("click", open);
  byId("close-full-cv").addEventListener("click", () => dialog.close());
  return dialog;
}
