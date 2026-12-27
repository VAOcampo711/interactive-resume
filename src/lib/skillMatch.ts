import type { Job, Project } from '../types/resume';

export type TextPart = { text: string; isMatch: boolean };

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

// Case-insensitive, whole words only: a letter, digit or underscore on either side means the skill
// is part of a longer word, so "Java" doesn't match "JavaScript" and "SQL" doesn't match "NoSQL".
// Lookarounds rather than \b so skills that start or end with punctuation (C++, .NET) still match.
const skillPattern = (skill: string) => new RegExp(String.raw`(?<!\w)${escapeRegExp(skill)}(?!\w)`, 'gi');

export const mentionsSkill = (text: string, skill: string) =>
    skill.trim().length > 0 && skillPattern(skill).test(text);

// Splits text into the parts that name the skill and the parts that don't, in order
export function splitBySkill(text: string, skill: string): TextPart[] {
    const parts: TextPart[] = [];
    let lastIndex = 0;

    if (skill.trim().length > 0) {
        for (const match of text.matchAll(skillPattern(skill))) {
            if (match.index > lastIndex) {
                parts.push({ text: text.slice(lastIndex, match.index), isMatch: false });
            }
            parts.push({ text: match[0], isMatch: true });
            lastIndex = match.index + match[0].length;
        }
    }

    if (lastIndex < text.length) {
        parts.push({ text: text.slice(lastIndex), isMatch: false });
    }
    return parts;
}

export const projectUsesSkill = (project: Project, skill: string) =>
    mentionsSkill(project.description, skill) ||
    (project.tech ?? []).some((tech) => mentionsSkill(tech, skill));

// Each work bullet and each project that mentions the skill counts once
export const countSkillMentions = (skill: string, jobs: Job[], projects: Project[]) =>
    jobs.flatMap((job) => job.details).filter((detail) => mentionsSkill(detail, skill)).length +
    projects.filter((project) => projectUsesSkill(project, skill)).length;
