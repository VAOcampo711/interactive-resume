// Page metadata: the live URL and the short description used for search results and link previews
export type SiteInfo = { url: string; description: string };
export type Introduction = { name: string; headline: string; summary: string };
export type Job = { company: string; role: string; period: string; details: string[] };
export type EducationEntry = { institution: string; degree: string; year: string };
export type SkillCategory = { category: string; skills: string[] };
// image is a path under public/, such as "/assets/projects/screenshot.png"
export type Project = {
    title: string;
    description: string;
    tech?: string[];
    github?: string;
    demo?: string;
    image?: string;
};
export type ContactInfo = { email: string; mobile: string; linkedin: string; github?: string };

export type Resume = {
    site: SiteInfo;
    introduction: Introduction;
    workExperience: Job[];
    education: EducationEntry[];
    skills: SkillCategory[];
    projects: Project[];
    contact: ContactInfo;
};
