import { sections } from "../cv/cv";

// The one skill a shown project's text names.
export const PROJECT_SKILL = "TypeScript";

export interface SkillGroup {
  jobId: string;
  skills: string[];
}

export function skillNames(): string[] {
  const skills = sections.find(({ id }) => id === "skills");
  return (skills?.groups ?? []).flatMap(({ items }) =>
    items.map(({ text }) => text),
  );
}

// Otherwise "Preact" would count as React.
function namesWholeWord(text: string, skill: string): boolean {
  const literal = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<!\\w)${literal}(?!\\w)`).test(text);
}

function latestJobNaming(skill: string): string {
  const job = [...sections]
    .reverse()
    .find(({ bullets = [] }) => namesWholeWord(bullets.join(" "), skill));
  if (!job) throw new Error(`No job's text names ${skill}`);
  return job.id;
}

export const origins: Readonly<Record<string, string>> = Object.fromEntries(
  skillNames().map((skill) => [skill, latestJobNaming(skill)]),
);

export function skillsOf(jobId: string): string[] {
  return skillNames().filter((skill) => origins[skill] === jobId);
}

export function groupSkillsLatestJobFirst(): SkillGroup[] {
  const jobIds = sections
    .map(({ id }) => id)
    .filter((id) => Object.values(origins).includes(id));
  return jobIds.reverse().map((jobId) => ({
    jobId,
    skills: skillsOf(jobId),
  }));
}

export function jobTag(jobId: string): string {
  const section = sections.find(({ id }) => id === jobId);
  if (!section?.meta) throw new Error(`${jobId} has no heading and period`);
  const name = section.heading.split(",")[0];
  const period = section.meta.split(", ").at(-1);
  return `${name}\n${period}`;
}
