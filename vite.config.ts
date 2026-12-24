import { defineConfig } from "vite";
import { renderAll } from "./src/cv/render";
import { injectFullCv } from "./src/cv/inject";

// The CV is in the served HTML, so it reads without JS or WebGL and is indexable.
const fullCvPlugin = {
  name: "full-cv",
  transformIndexHtml: (html: string) => injectFullCv(html, renderAll()),
};

// base "./" keeps asset URLs relative so the site works under the GitHub Pages subpath.
export default defineConfig({
  root: "src",
  publicDir: "../static",
  base: "./",
  build: { outDir: "../dist", emptyOutDir: true },
  plugins: [fullCvPlugin],
});
