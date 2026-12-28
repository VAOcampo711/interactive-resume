// @vitest-environment node
import { describe, it, expect } from 'vitest';
import resume from '../data/resume.json';
import type { Resume } from '../types/resume';
import indexHtml from '../../index.html?raw';
import { injectHeadTags } from '../lib/seo';
import { THEME_STORAGE_KEY } from '../hooks/useTheme';
import { monthsInPeriod } from '../lib/duration';
import { fillExperience } from '../lib/experience';

// Checks the real content in resume.json — component tests use their own fixtures
const data: Resume = resume;
const publicFiles = Object.keys(import.meta.glob('../../public/*'))
    .map(path => path.split('/').pop());
// Every file under public/, as the path the site serves it at ("/assets/cv/x.pdf")
const servedFiles = Object.keys(import.meta.glob('../../public/**/*'))
    .map(path => path.replace('../../public', ''));
// index.html as the build serves it, with the head tags generated from resume.json
const builtHtml = injectHeadTags(indexHtml, data);

const isFilled = (value: string) => value.trim().length > 0;

const isHttpsUrl = (value: string) => {
    try {
        return new URL(value).protocol === 'https:';
    } catch {
        return false;
    }
};

const duplicates = (values: string[]) => values.filter((v, i) => values.indexOf(v) !== i);

describe('resume.json content', () => {
    it('has a name, headline and summary', () => {
        expect(isFilled(data.introduction.name)).toBe(true);
        expect(isFilled(data.introduction.headline)).toBe(true);
        expect(isFilled(data.introduction.summary)).toBe(true);
    });

    it('leaves no unfilled placeholder in the summary, such as a misspelt {experience}', () => {
        const summary = fillExperience(data.introduction.summary, data.workExperience, new Date());
        expect(summary).not.toMatch(/[{}]/);
    });

    it('has the live site URL and a description short enough for search results', () => {
        expect(isHttpsUrl(data.site.url), 'bad site URL').toBe(true);
        expect(data.site.url.endsWith('/'), 'site URL should end with /').toBe(true);
        expect(isFilled(data.site.description)).toBe(true);
        // Search engines cut descriptions off at around 160 characters
        expect(`${data.introduction.name} – ${data.site.description}`.length).toBeLessThanOrEqual(160);
    });

    it('has at least one entry in every section', () => {
        expect(data.workExperience.length).toBeGreaterThan(0);
        expect(data.education.length).toBeGreaterThan(0);
        expect(data.skills.length).toBeGreaterThan(0);
        expect(data.projects.length).toBeGreaterThan(0);
    });

    it('starts work experience with a company (blank companies continue the one above)', () => {
        expect(isFilled(data.workExperience[0].company)).toBe(true);
        data.workExperience.forEach(job => {
            expect(job.company, `untrimmed company for ${job.role}`).toBe(job.company.trim());
        });
    });

    it('has a role, period and filled-in details for every job', () => {
        data.workExperience.forEach(job => {
            expect(isFilled(job.role), `role missing for ${job.period}`).toBe(true);
            expect(isFilled(job.period), `period missing for ${job.role}`).toBe(true);
            expect(job.details.length, `no details for ${job.role}`).toBeGreaterThan(0);
            job.details.forEach(detail => expect(isFilled(detail), `blank detail in ${job.role}`).toBe(true));
        });
    });

    it('writes every work period so its duration can be shown ("Sep 2025 – Present" or "Nov 2023 – Aug 2025")', () => {
        data.workExperience.forEach(job => {
            expect(monthsInPeriod(job.period, new Date()), `can't read the period of ${job.role}: "${job.period}"`).not.toBeNull();
        });
    });

    it('has an institution, degree and year for every education entry', () => {
        data.education.forEach(edu => {
            expect(isFilled(edu.institution)).toBe(true);
            expect(isFilled(edu.degree)).toBe(true);
            expect(isFilled(edu.year), `year missing for ${edu.degree}`).toBe(true);
        });
    });

    it('has a name and at least one filled-in skill for every skill category', () => {
        data.skills.forEach(group => {
            expect(isFilled(group.category)).toBe(true);
            expect(group.skills.length, `no skills in ${group.category}`).toBeGreaterThan(0);
            group.skills.forEach(skill => expect(isFilled(skill), `blank skill in ${group.category}`).toBe(true));
        });
    });

    it('has a title, description and valid links for every project', () => {
        data.projects.forEach(project => {
            expect(isFilled(project.title)).toBe(true);
            expect(isFilled(project.description), `description missing for ${project.title}`).toBe(true);
            if (project.github !== undefined) {
                expect(isHttpsUrl(project.github), `bad GitHub link for ${project.title}`).toBe(true);
            }
            if (project.demo !== undefined) {
                expect(isHttpsUrl(project.demo), `bad demo link for ${project.title}`).toBe(true);
            }
        });
    });

    it('lists filled-in, unique tech for projects that have it', () => {
        data.projects.forEach(project => {
            (project.tech ?? []).forEach(tech => expect(isFilled(tech), `blank tech in ${project.title}`).toBe(true));
            expect(duplicates(project.tech ?? []), project.title).toEqual([]);
        });
    });

    it('only uses project images that exist in public/', () => {
        data.projects
            .filter(project => project.image !== undefined)
            .forEach(project => expect(servedFiles, `missing image for ${project.title}`).toContain(project.image));
    });

    it('has valid contact details', () => {
        const { email, mobile, linkedin, github } = data.contact;
        expect(email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
        expect(isFilled(mobile)).toBe(true);
        expect(isHttpsUrl(linkedin), 'bad LinkedIn link').toBe(true);
        if (github !== undefined) {
            expect(isHttpsUrl(github), 'bad GitHub link').toBe(true);
        }
    });

    // The components use these values as React keys, so they must be unique
    it('has no duplicate entries that would collide as list keys', () => {
        expect(duplicates(data.skills.map(g => g.category))).toEqual([]);
        data.skills.forEach(group => expect(duplicates(group.skills), group.category).toEqual([]));
        expect(duplicates(data.projects.map(p => p.title))).toEqual([]);
        expect(duplicates(data.workExperience.map(j => `${j.role}-${j.period}`))).toEqual([]);
        data.workExperience.forEach(job => expect(duplicates(job.details), job.role).toEqual([]));

        const institutions = [...new Set(data.education.map(e => e.institution))];
        institutions.forEach(institution => {
            const degrees = data.education.filter(e => e.institution === institution).map(e => e.degree);
            expect(duplicates(degrees), institution).toEqual([]);
        });
    });

    it('generates the index.html title and metadata from the resume name', () => {
        const name = data.introduction.name;
        const titleMatch = builtHtml.match(/<title>([^<]+)<\/title>/);
        const ogTitleMatch = builtHtml.match(/<meta\s+property="og:title"\s+content="([^"]+)"/);
        const descMatch = builtHtml.match(/<meta\s+name="description"\s+content="([^"]+)"/);
        const ogImageAltMatch = builtHtml.match(/<meta\s+property="og:image:alt"\s+content="([^"]+)"/);

        expect(titleMatch?.[1]).toContain(name);
        expect(ogTitleMatch?.[1]).toContain(name);
        expect(descMatch?.[1]).toContain(name);
        expect(ogImageAltMatch?.[1]).toContain(name);
    });

    it('references favicon and Open Graph image assets that exist in public/', () => {
        const faviconMatch = builtHtml.match(/<link\s+rel="icon"[^>]*href="\/([^"]+)"/);
        const ogImageMatch = builtHtml.match(/<meta\s+property="og:image"\s+content="https?:\/\/[^/]+\/([^"]+)"/);

        expect(faviconMatch?.[1]).toBeDefined();
        expect(publicFiles).toContain(faviconMatch?.[1]);

        expect(ogImageMatch?.[1]).toBeDefined();
        expect(publicFiles).toContain(ogImageMatch?.[1]);
    });

    it('sets the theme before first paint using the same storage key as useTheme', () => {
        expect(indexHtml).toContain(`localStorage.getItem('${THEME_STORAGE_KEY}')`);
    });
});
