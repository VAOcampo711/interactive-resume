// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { countSkillMentions, mentionsSkill, projectUsesSkill, splitBySkill } from '../lib/skillMatch';
import type { Job, Project } from '../types/resume';

describe('mentionsSkill', () => {
    it('matches whole words regardless of case', () => {
        expect(mentionsSkill('Built features in React', 'React')).toBe(true);
        expect(mentionsSkill('practised agile delivery', 'Agile')).toBe(true);
        expect(mentionsSkill('Wrote Cucumber/Gherkin scenarios', 'Gherkin')).toBe(true);
    });

    it('does not match a skill inside a longer word', () => {
        expect(mentionsSkill('Wrote JavaScript data-fix scripts', 'Java')).toBe(false);
        expect(mentionsSkill('Worked with NoSQL stores', 'SQL')).toBe(false);
        expect(mentionsSkill('Hosted on GitHub', 'Git')).toBe(false);
        expect(mentionsSkill('Used reactive streams', 'React')).toBe(false);
    });

    it('matches skills that contain or end with punctuation', () => {
        expect(mentionsSkill('APIs in Node.js and C++', 'Node.js')).toBe(true);
        expect(mentionsSkill('APIs in Node.js and C++', 'C++')).toBe(true);
        expect(mentionsSkill('APIs in Nodexjs', 'Node.js')).toBe(false);
    });

    it('treats regex characters in a skill literally', () => {
        expect(mentionsSkill('Release (and change) management', 'Release (and change)')).toBe(true);
        expect(mentionsSkill('a+b', 'a.b')).toBe(false);
    });

    it('returns false when the skill is blank', () => {
        expect(mentionsSkill('Built features in React', '')).toBe(false);
        expect(mentionsSkill('Built features in React', '   ')).toBe(false);
    });
});

describe('splitBySkill', () => {
    it('splits text into matching and non-matching parts in order', () => {
        expect(splitBySkill('MongoDB scripts and mongodb fixes', 'MongoDB')).toEqual([
            { text: 'MongoDB', isMatch: true },
            { text: ' scripts and ', isMatch: false },
            { text: 'mongodb', isMatch: true },
            { text: ' fixes', isMatch: false },
        ]);
    });

    it('returns the whole text as one part when nothing matches or the skill is blank', () => {
        expect(splitBySkill('Wrote tests', 'Java')).toEqual([{ text: 'Wrote tests', isMatch: false }]);
        expect(splitBySkill('Wrote tests', '')).toEqual([{ text: 'Wrote tests', isMatch: false }]);
        expect(splitBySkill('', '')).toEqual([]);
    });

    it('handles a match that is the whole text', () => {
        expect(splitBySkill('Jenkins', 'Jenkins')).toEqual([{ text: 'Jenkins', isMatch: true }]);
    });
});

describe('projectUsesSkill', () => {
    const project: Project = {
        title: 'Site',
        description: 'A resume built with React',
        tech: ['TypeScript', 'GitHub Actions'],
    };

    it('matches the description or any tech entry', () => {
        expect(projectUsesSkill(project, 'React')).toBe(true);
        expect(projectUsesSkill(project, 'typescript')).toBe(true);
        expect(projectUsesSkill(project, 'GitHub')).toBe(true);
        expect(projectUsesSkill(project, 'Python')).toBe(false);
    });

    it('works for projects without a tech list', () => {
        expect(projectUsesSkill({ title: 'Tool', description: 'Python scripts' }, 'Python')).toBe(true);
    });
});

describe('countSkillMentions', () => {
    const jobs: Job[] = [
        { company: 'Acme', role: 'Dev', period: '2024', details: ['MongoDB fixes', 'Java services', 'MongoDB scripts'] },
        { company: '', role: 'Grad', period: '2023', details: ['Wrote tests'] },
    ];
    const projects: Project[] = [
        { title: 'One', description: 'Uses MongoDB' },
        { title: 'Two', description: 'Static site' },
    ];

    it('counts each matching bullet and each matching project once', () => {
        expect(countSkillMentions('MongoDB', jobs, projects)).toBe(3);
        expect(countSkillMentions('Java', jobs, projects)).toBe(1);
        expect(countSkillMentions('Python', jobs, projects)).toBe(0);
    });
});
