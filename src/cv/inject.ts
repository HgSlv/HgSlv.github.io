export const FULL_CV_PLACEHOLDER = "<!-- full-cv -->";

export function injectFullCv(html: string, cvHtml: string): string {
  if (!html.includes(FULL_CV_PLACEHOLDER)) {
    throw new Error(`index.html is missing ${FULL_CV_PLACEHOLDER}`);
  }
  return html.replace(FULL_CV_PLACEHOLDER, () => cvHtml);
}
