// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { HEAD_PLACEHOLDER, OG_IMAGE, injectHeadTags, personSchema, renderHeadTags } from '../lib/seo';
import type { Resume } from '../types/resume';

const mockResume: Resume = {
    site: { url: 'https://jane.example.com/', description: 'Developer building "fast" & <safe> apps.' },
    introduction: { name: 'Jane Doe', headline: 'Software Engineer', summary: 'Summary' },
    workExperience: [
        { company: 'Acme', role: 'Engineer', period: 'Jan 2024 – Present', details: ['Built things'] },
        { company: 'Beta', role: 'Intern', period: '2023', details: ['Learnt things'] },
    ],
    education: [
        { institution: 'Uni', degree: 'BSc', year: '2022' },
        { institution: 'Uni', degree: 'MSc', year: '2023' },
        { institution: 'Bootcamp', degree: 'Certificate', year: '2021' },
    ],
    skills: [
        { category: 'Languages', skills: ['TypeScript', 'Java'] },
        { category: 'Testing', skills: ['Java', 'Vitest'] },
    ],
    projects: [],
    contact: {
        email: 'jane@example.com',
        mobile: '+64 21 000 0000',
        linkedin: 'https://www.linkedin.com/in/jane',
        github: 'https://github.com/jane',
    },
};

// Pulls the JSON-LD back out of the rendered tags, the way a search engine would read it
const readJsonLd = (html: string) => {
    const match = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
    return JSON.parse(match![1]);
};

describe('renderHeadTags', () => {
    it('builds the title, description and canonical link from the resume', () => {
        const html = renderHeadTags(mockResume);

        expect(html).toContain('<title>Jane Doe Resume</title>');
        expect(html).toContain(
            '<meta name="description" content="Jane Doe – Developer building &quot;fast&quot; &amp; &lt;safe&gt; apps." />'
        );
        expect(html).toContain('<link rel="canonical" href="https://jane.example.com/" />');
    });

    it('builds the Open Graph and Twitter tags', () => {
        const html = renderHeadTags(mockResume);

        expect(html).toContain('<meta property="og:url" content="https://jane.example.com/" />');
        expect(html).toContain('<meta property="og:title" content="Jane Doe Resume" />');
        expect(html).toContain(`<meta property="og:image" content="https://jane.example.com/${OG_IMAGE.file}" />`);
        expect(html).toContain(`<meta property="og:image:width" content="${OG_IMAGE.width}" />`);
        expect(html).toContain(`<meta property="og:image:height" content="${OG_IMAGE.height}" />`);
        expect(html).toContain('<meta property="og:image:alt" content="Jane Doe, Software Engineer" />');
        expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
    });

    it('adds the slash between the site URL and the image when the URL has none', () => {
        const html = renderHeadTags({ ...mockResume, site: { ...mockResume.site, url: 'https://jane.example.com' } });

        expect(html).toContain(`<meta property="og:image" content="https://jane.example.com/${OG_IMAGE.file}" />`);
    });

    it('embeds the person schema as JSON-LD that cannot close its own script tag', () => {
        const resume: Resume = {
            ...mockResume,
            introduction: { ...mockResume.introduction, headline: 'Engineer</script><script>alert(1)</script>' },
        };
        const html = renderHeadTags(resume);

        expect(html.match(/<\/script>/g)).toHaveLength(1);
        expect(readJsonLd(html)).toEqual(personSchema(resume));
    });
});

describe('personSchema', () => {
    it('describes the person, their current employer, schools, skills and profiles', () => {
        expect(personSchema(mockResume)).toEqual({
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: 'Jane Doe',
            jobTitle: 'Software Engineer',
            description: mockResume.site.description,
            url: 'https://jane.example.com/',
            sameAs: ['https://www.linkedin.com/in/jane', 'https://github.com/jane'],
            worksFor: { '@type': 'Organization', name: 'Acme' },
            alumniOf: [
                { '@type': 'EducationalOrganization', name: 'Uni' },
                { '@type': 'EducationalOrganization', name: 'Bootcamp' },
            ],
            knowsAbout: ['TypeScript', 'Java', 'Vitest'],
        });
    });

    it('leaves out the employer when the latest role has ended, and GitHub when there is none', () => {
        const schema = personSchema({
            ...mockResume,
            workExperience: [{ company: 'Acme', role: 'Engineer', period: '2022 – 2024', details: ['Built'] }],
            contact: { ...mockResume.contact, github: undefined },
        });

        expect(schema).not.toHaveProperty('worksFor');
        expect(schema.sameAs).toEqual(['https://www.linkedin.com/in/jane']);
    });

    it('handles an empty workExperience list without failing', () => {
        const schema = personSchema({ ...mockResume, workExperience: [] });

        expect(schema).not.toHaveProperty('worksFor');
    });
});

describe('injectHeadTags', () => {
    it('replaces the placeholder with the generated tags', () => {
        const html = `<head>\n    ${HEAD_PLACEHOLDER}\n</head>`;
        const result = injectHeadTags(html, mockResume);

        expect(result).not.toContain(HEAD_PLACEHOLDER);
        expect(result).toContain(renderHeadTags(mockResume));
    });

    it('inserts "$" in the content literally rather than as a replacement pattern', () => {
        const resume = { ...mockResume, site: { ...mockResume.site, description: "Costs $& and $'" } };

        expect(injectHeadTags(HEAD_PLACEHOLDER, resume)).toContain('Costs $&amp; and $\'');
    });

    it('fails loudly when index.html has no placeholder', () => {
        expect(() => injectHeadTags('<head></head>', mockResume)).toThrow(HEAD_PLACEHOLDER);
    });
});
