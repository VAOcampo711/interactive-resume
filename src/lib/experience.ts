import type { Job } from '../types/resume';
import { totalMonths } from './duration';
import { groupJobsByCompany } from './jobs';

// Goes in introduction.summary, as in "Software developer with {experience} experience on ..."
const EXPERIENCE_PLACEHOLDER = '{experience}';

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

const yearsPhrase = (years: number) => `${NUMBER_WORDS[years] ?? years} ${years === 1 ? "year's" : "years'"}`;

// 46 -> "nearly four years'". Null under 9 months, which is too short to describe in years.
export function describeExperience(months: number): string | null {
    const years = Math.floor(months / 12);
    const rest = months % 12;
    if (rest >= 9) {
        return `nearly ${yearsPhrase(years + 1)}`;
    }
    if (years === 0) {
        return null;
    }
    if (rest === 0) {
        return yearsPhrase(years);
    }
    return `${rest <= 3 ? 'just over' : 'over'} ${yearsPhrase(years)}`;
}

// Fills the placeholder with the time at the most recent company, from the same total Work Experience
// shows for it. When that can't be described, the placeholder goes and "with experience on" still reads.
export function fillExperience(summary: string, jobs: Job[], now: Date): string {
    const periods = groupJobsByCompany(jobs).at(0)?.jobs.map((job) => job.period) ?? [];
    const months = totalMonths(periods, now);
    const experience = months === null ? null : describeExperience(months);
    return experience === null
        ? summary.replaceAll(`${EXPERIENCE_PLACEHOLDER} `, '').replaceAll(EXPERIENCE_PLACEHOLDER, '')
        : summary.replaceAll(EXPERIENCE_PLACEHOLDER, experience);
}
