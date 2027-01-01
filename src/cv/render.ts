import { sections, type Group, type Item, type Section } from "./cv";

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (character) => ESCAPES[character]);
}

function renderLink(label: string, url: string): string {
  const newTab = /^https?:/.test(url)
    ? ' target="_blank" rel="noopener noreferrer"'
    : "";
  return `<a href="${escapeHtml(url)}"${newTab}>${escapeHtml(label)}</a>`;
}

function renderMeta(text: string | undefined): string {
  return text ? `<p class="meta">${escapeHtml(text)}</p>` : "";
}

function renderHeader({ level, heading, meta, avatar }: Section): string {
  const image = avatar
    ? '<img src="./avatar.jpeg" alt="" width="86" height="86" />'
    : "";
  const title = `<h${level}>${escapeHtml(heading)}</h${level}>`;
  return `<header class="cv-header">${image}<div>${title}${renderMeta(meta)}</div></header>`;
}

function renderParagraphs(paragraphs: string[] = []): string {
  return paragraphs.map((text) => `<p>${escapeHtml(text)}</p>`).join("");
}

function renderBullets(bullets: string[] = []): string {
  if (bullets.length === 0) return "";
  const items = bullets.map((text) => `<li>${escapeHtml(text)}</li>`);
  return `<ul>${items.join("")}</ul>`;
}

function renderItem({ text, url, note }: Item): string {
  const title = url ? renderLink(text, url) : escapeHtml(text);
  return `<li>${title}${renderMeta(note)}</li>`;
}

function renderGroup({ label, items }: Group): string {
  const title = label ? `<h3 class="meta">${escapeHtml(label)}</h3>` : "";
  return `${title}<ul>${items.map(renderItem).join("")}</ul>`;
}

function renderLinks(links: Section["links"] = []): string {
  if (links.length === 0) return "";
  const items = links.map(
    ({ label, url }) => `<li>${renderLink(label, url)}</li>`,
  );
  return `<ul class="links">${items.join("")}</ul>`;
}

export function renderSection(section: Section): string {
  const groups = (section.groups ?? [])
    .filter(({ hidden }) => !hidden)
    .map(renderGroup)
    .join("");
  return `<section class="cv-section">${renderHeader(section)}${renderParagraphs(section.paragraphs)}${renderBullets(section.bullets)}${groups}${renderLinks(section.links)}</section>`;
}

// The journey runs in career order; a document puts the newest first.
function newestFirst(): Section[] {
  const [intro, ...rest] = sections;
  const skillsIndex = rest.findIndex(({ id }) => id === "skills");
  const career = rest.slice(0, skillsIndex).reverse();
  return [intro, ...career, ...rest.slice(skillsIndex)];
}

export function renderAll(): string {
  return newestFirst().map(renderSection).join("");
}
