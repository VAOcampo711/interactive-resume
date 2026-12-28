import { describe, it, expect } from 'vitest';
import { describeExperience, fillExperience } from '../lib/experience';
import type { Job } from '../types/resume';

const job = (company: string, period: string): Job => ({ company, role: 'Developer', period, details: ['Did things'] });

describe('describeExperience', () => {
    it.each([
        [9, "nearly one year's"],
        [11, "nearly one year's"],
        [12, "one year's"],
        [13, "just over one year's"],
        [16, "over one year's"],
        [44, "over three years'"],
        [45, "nearly four years'"],
        [47, "nearly four years'"],
        [48, "four years'"],
        [49, "just over four years'"],
        [51, "just over four years'"],
        [52, "over four years'"],
        [56, "over four years'"],
        [57, "nearly five years'"],
        [120, "ten years'"],
        [129, "nearly 11 years'"],
    ])('describes %i months as "%s"', (months, phrase) => {
        expect(describeExperience(months)).toBe(phrase);
    });

    it.each([0, 1, 8])('has no phrase for %i months', (months) => {
        expect(describeExperience(months)).toBeNull();
    });
});

describe('fillExperience', () => {
    const summary = 'Software developer with {experience} experience on registry platforms.';
    // Three roles in a row at one company from Mar 2023, then an earlier job that shouldn't count
    const jobs = [
        job('Acme', 'Sep 2025 – Present'),
        job('', 'Nov 2023 – Aug 2025'),
        job('', 'Mar 2023 – Oct 2023'),
        job('Earlier Co', 'Jul 2022 – Sep 2022'),
    ];

    it.each([
        ['Jan 2027', new Date(2027, 0, 31), "nearly four years'"],
        ['Feb 2027', new Date(2027, 1, 1), "four years'"],
        ['Mar 2027', new Date(2027, 2, 1), "just over four years'"],
        ['Jun 2027', new Date(2027, 5, 1), "over four years'"],
        ['Nov 2027', new Date(2027, 10, 1), "nearly five years'"],
    ])('uses the time at the most recent company in %s', (_, now, phrase) => {
        expect(fillExperience(summary, jobs, now)).toBe(`Software developer with ${phrase} experience on registry platforms.`);
    });

    it('stops counting when the most recent job has ended', () => {
        expect(fillExperience(summary, [job('Acme', 'Jan 2020 – Dec 2021')], new Date(2027, 0, 1))).toContain("with two years' experience");
    });

    it.each([
        ['the period cannot be read', [job('Acme', '2023 – Present')]],
        ['the job has only just started', [job('Acme', 'Dec 2026 – Present')]],
        ['there are no jobs', []],
    ])('drops the placeholder when %s', (_, someJobs) => {
        expect(fillExperience(summary, someJobs, new Date(2026, 11, 28))).toBe('Software developer with experience on registry platforms.');
    });

    it('never leaves the placeholder behind, even with no space after it', () => {
        expect(fillExperience('Experience: {experience}', [], new Date(2026, 11, 28))).toBe('Experience: ');
    });

    it('leaves a summary without the placeholder alone', () => {
        expect(fillExperience('Software developer.', jobs, new Date(2026, 11, 28))).toBe('Software developer.');
    });
});
