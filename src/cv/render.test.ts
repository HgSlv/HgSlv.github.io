import { describe, expect, it } from "vitest";
import { renderAll, renderSection } from "./render";

describe("renderSection", () => {
  it("escapes markup in text and urls", () => {
    const html = renderSection({
      id: "x",
      level: 2,
      heading: "A & <b>",
      groups: [{ items: [{ text: "t", url: 'https://x/?a=1&b="2"' }] }],
    });
    expect(html).toContain("A &amp; &lt;b&gt;");
    expect(html).toContain("a=1&amp;b=&quot;2&quot;");
    expect(html).not.toContain("<b>");
  });

  it("leaves out hidden groups", () => {
    const html = renderSection({
      id: "x",
      level: 2,
      heading: "X",
      groups: [
        { items: [{ text: "Shown" }] },
        { hidden: true, items: [{ text: "Parked" }] },
      ],
    });
    expect(html).toContain("Shown");
    expect(html).not.toContain("Parked");
  });

  it("opens web links in a new tab, but not mail links", () => {
    const html = renderSection({
      id: "x",
      level: 2,
      heading: "X",
      links: [
        { label: "Web", url: "https://example.com" },
        { label: "Mail", url: "mailto:a@example.com" },
      ],
    });
    expect(html).toContain(
      '<a href="https://example.com" target="_blank" rel="noopener noreferrer">Web</a>',
    );
    expect(html).toContain('<a href="mailto:a@example.com">Mail</a>');
  });
});

describe("renderAll", () => {
  const html = renderAll();

  it("puts the newest job first and education after the jobs", () => {
    const headings = [...html.matchAll(/<h[12]>(.*?)<\/h[12]>/g)].map(
      ([, heading]) => heading,
    );
    expect(headings).toEqual([
      "Hugo da Silva",
      "INTERSPORT Digital, Heilbronn",
      "ePages, Hamburg",
      "Moloni, Lisbon",
      "Education, Vila Real",
      "Skills",
      "Projects",
      "Languages and interests",
    ]);
  });

  it("has a single h1 and links to LinkedIn", () => {
    expect(html.match(/<h1>/g)).toHaveLength(1);
    expect(html).toContain("https://linkedin.com/in/HgSlv");
  });
});
