import type { Resume } from '../types/resume';

// index.html holds this comment where the generated tags go (see the resume-head plugin in vite.config.ts)
export const HEAD_PLACEHOLDER = '<!-- resume-head -->';

// Link-preview image in public/. It's drawn by hand, so update it when the name or headline changes.
export const OG_IMAGE = { file: 'og-image.png', width: 1200, height: 630 } as const;

const escapeHtml = (value: string) =>
    value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const withTrailingSlash = (url: string) => (url.endsWith('/') ? url : `${url}/`);

// schema.org Person data, which search engines use for name, role and profile links
export function personSchema({ site, introduction, workExperience, education, skills, contact }: Resume) {
    const currentJob = workExperience[0];
    const currentEmployer = currentJob && /present/i.test(currentJob.period) ? currentJob.company.trim() : '';

    return {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: introduction.name,
        jobTitle: introduction.headline,
        description: site.description,
        url: site.url,
        sameAs: [contact.linkedin, ...(contact.github ? [contact.github] : [])],
        ...(currentEmployer ? { worksFor: { '@type': 'Organization', name: currentEmployer } } : {}),
        alumniOf: [...new Set(education.map((entry) => entry.institution))].map((name) => ({
            '@type': 'EducationalOrganization',
            name,
        })),
        knowsAbout: [...new Set(skills.flatMap((group) => group.skills))],
    };
}

export function renderHeadTags(resume: Resume): string {
    const { site, introduction } = resume;
    const title = `${introduction.name} Resume`;
    const meta = (attribute: 'name' | 'property', key: string, content: string | number) =>
        `<meta ${attribute}="${key}" content="${escapeHtml(String(content))}" />`;
    // Escaping "<" keeps a "</script>" inside the data from ending the script element
    const jsonLd = JSON.stringify(personSchema(resume)).replaceAll('<', String.raw`\u003c`);

    return [
        `<title>${escapeHtml(title)}</title>`,
        meta('name', 'description', `${introduction.name} – ${site.description}`),
        `<link rel="canonical" href="${escapeHtml(site.url)}" />`,
        '',
        '<!-- Link previews (LinkedIn, Slack, etc.) -->',
        meta('property', 'og:type', 'website'),
        meta('property', 'og:url', site.url),
        meta('property', 'og:title', title),
        meta('property', 'og:description', site.description),
        meta('property', 'og:image', `${withTrailingSlash(site.url)}${OG_IMAGE.file}`),
        meta('property', 'og:image:width', OG_IMAGE.width),
        meta('property', 'og:image:height', OG_IMAGE.height),
        meta('property', 'og:image:alt', `${introduction.name}, ${introduction.headline}`),
        meta('name', 'twitter:card', 'summary_large_image'),
        '',
        '<!-- Structured data for search engines -->',
        `<script type="application/ld+json">${jsonLd}</script>`,
    ]
        .map((line) => (line === '' ? '' : `    ${line}`))
        .join('\n')
        .trimStart();
}

export function injectHeadTags(html: string, resume: Resume): string {
    if (!html.includes(HEAD_PLACEHOLDER)) {
        throw new Error(`index.html is missing the ${HEAD_PLACEHOLDER} placeholder for the generated head tags`);
    }
    // A replacer function, so "$" in the content isn't treated as a replacement pattern
    return html.replace(HEAD_PLACEHOLDER, () => renderHeadTags(resume));
}
