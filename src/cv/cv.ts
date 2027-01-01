export interface Link {
  label: string;
  url: string;
}

export interface Item {
  text: string;
  url?: string;
  note?: string;
}

export interface Group {
  label?: string;
  hidden?: true;
  items: Item[];
}

export interface Section {
  id: string;
  level: 1 | 2;
  heading: string;
  meta?: string;
  avatar?: true;
  paragraphs?: string[];
  bullets?: string[];
  groups?: Group[];
  links?: Link[];
}

export interface Contact {
  email?: string;
  pdf?: string;
}

// TODO: email and PDF are not supplied yet; set them here and they render everywhere.
const contact: Contact = {};

export function contactLinks({ email, pdf }: Contact): Link[] {
  const links: Link[] = [
    { label: "LinkedIn", url: "https://linkedin.com/in/HgSlv" },
    { label: "GitHub", url: "https://github.com/HgSlv" },
  ];
  if (email) links.push({ label: "Email", url: `mailto:${email}` });
  if (pdf) links.push({ label: "PDF", url: pdf });
  return links;
}

const SUMMARY =
  "For 13 years I’ve built the e-commerce systems where the money moves: checkouts, payments and the integrations merchants depend on.";

export const sections: readonly Section[] = [
  {
    id: "intro",
    level: 1,
    heading: "Hugo da Silva",
    meta: "Senior Full Stack Software Engineer",
    avatar: true,
    paragraphs: [
      SUMMARY,
      "Currently building with Kotlin, TypeScript, Preact, Kafka and AWS.",
    ],
    links: contactLinks(contact),
  },
  {
    id: "education",
    level: 2,
    heading: "Education, Vila Real",
    paragraphs: [
      "B.S. in Electrical and Computer Engineering",
      "Universidade de Trás-os-Montes e Alto Douro",
    ],
  },
  {
    id: "moloni",
    level: 2,
    heading: "Moloni, Lisbon",
    meta: "Full Stack Developer, 2013–2016",
    paragraphs: [
      "Moloni is an innovative startup focused on business management software.",
    ],
    bullets: [
      "Frontend and backend development with PHP, Prototype.Js and MySQL.",
      "Increased by 10x the amount of pages allowed by pdf report exportation. Achieved by developing a lower level library.",
      "Developed a Shopify integration that connects with Moloni billing software issuing certified invoices, automates processes and complies with the Portuguese legislation.",
      "Helped the company grow from startup to leading online billing software in Portugal.",
    ],
  },
  {
    id: "epages",
    level: 2,
    heading: "ePages, Hamburg",
    meta: "Full Stack Developer, 2017–2024",
    paragraphs: [
      "ePages makes online shop software for small and mid-sized businesses.",
    ],
    bullets: [
      "Developed frontend and backend with Java (JAX-RS, Spring Boot), JavaScript, TypeScript, React, Perl and MongoDB.",
      "Designed, developed and maintained integrations with third-party systems for payments, deliveries, product portals, marketplaces and ERP clients, used every day by thousands of merchants. Most notably Amazon Pay, Mollie Payments, Saferpay, Sendcloud and Google Smart Shopping.",
      "Maintained and extended the REST API, and documented it with the Technical Writing team.",
      "Worked in a Scrum team with Linux, Git and Google Cloud.",
    ],
  },
  {
    id: "intersport",
    level: 2,
    heading: "INTERSPORT Digital, Heilbronn",
    meta: "Full Stack Software Engineer, 2024–present",
    paragraphs: [
      "INTERSPORT Digital runs intersport.de. Its checkout, which every online order goes through, belongs to Team Buy.",
    ],
    bullets: [
      "Build the checkout from cart to order handover: Kotlin services (Spring Boot, Ktor, PostgreSQL) and server-rendered interfaces in TypeScript, Node.js and Preact.",
      "Run the services on AWS Lambda and ECS Fargate, with infrastructure as code in Pulumi.",
      "Integrate payment methods (cards, PayPal, Klarna, Apple Pay, Google Pay), vouchers, gift cards and address validation.",
      "Build event-driven services with Kafka and Avro that replicate data into the checkout and pass orders to order management.",
      "Improve conversion, payment success and stability with web performance work and A/B tests.",
      "Own quality and operations: automated tests, Datadog monitoring and gradual rollouts with feature flags.",
    ],
  },
  {
    id: "skills",
    level: 2,
    heading: "Skills",
    groups: [
      {
        label: "Current stack",
        items: [
          "Kotlin",
          "TypeScript",
          "Spring Boot",
          "Ktor",
          "Node.js",
          "Preact",
          "Kafka",
          "PostgreSQL",
        ].map((text) => ({ text })),
      },
      {
        label: "Cloud and operations",
        items: ["AWS Lambda", "ECS Fargate", "Pulumi", "Datadog"].map(
          (text) => ({ text }),
        ),
      },
      {
        label: "Also worked with",
        items: [
          "Java",
          "JavaScript",
          "React",
          "Google Cloud",
          "JAX-RS",
          "MongoDB",
          "MySQL",
          "PHP",
          "Perl",
          "Linux",
          "Git",
          "Scrum",
        ].map((text) => ({ text })),
      },
    ],
  },
  {
    id: "projects",
    level: 2,
    heading: "Projects",
    groups: [
      {
        items: [
          {
            text: "Kassandra",
            url: "https://hgslv.github.io/kassandra/",
            note: "A TypeScript command-line tool that turns a folder of code, or of Mermaid diagrams, into one SVG you can zoom into.",
          },
        ],
      },
      {
        hidden: true,
        items: [
          {
            text: "React Portfolio Allocator and rebalancer",
            note: "A responsive website designed to help allocate capital and rebalance according to specific percentages. It uses a scraping API and React frontend",
          },
          {
            text: "Advent of code Bingo",
            note: "Basically a Bingo game for https://adventofcode.com/2021/day/4. Shows coding style and naming",
          },
        ],
      },
    ],
    links: [
      {
        label: "Kassandra on npm",
        url: "https://www.npmjs.com/package/kassandra",
      },
    ],
  },
  {
    id: "more",
    level: 2,
    heading: "Languages and interests",
    groups: [
      {
        label: "Spoken languages",
        items: [
          { text: "English (Professional)" },
          { text: "German (Intermediate)" },
          { text: "Portuguese (Native)" },
        ],
      },
      {
        label: "Interests",
        items: [{ text: "Reading", url: "https://www.goodreads.com/hgslv" }],
      },
    ],
    links: contactLinks(contact),
  },
];
