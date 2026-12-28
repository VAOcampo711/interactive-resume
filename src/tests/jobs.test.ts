import { describe, it, expect } from 'vitest';
import { groupJobsByCompany } from '../lib/jobs';
import type { Job } from '../types/resume';

const job = (company: string, role: string): Job => ({ company, role, period: 'Jan 2020 – Feb 2020', details: ['Did things'] });
const outline = (jobs: Job[]) => groupJobsByCompany(jobs).map((group) => [group.company, group.jobs.map((j) => j.role)]);

describe('groupJobsByCompany', () => {
    it('groups blank and repeated companies under the one above, ignoring stray spaces', () => {
        expect(outline([job('Acme', 'C'), job('', 'B'), job(' Acme ', 'A'), job('Other', 'Intern')])).toEqual([
            ['Acme', ['C', 'B', 'A']],
            ['Other', ['Intern']],
        ]);
    });

    it('keeps separate stints at the same company apart', () => {
        expect(outline([job('Acme', 'B'), job('Other', 'X'), job('Acme', 'A')])).toEqual([
            ['Acme', ['B']],
            ['Other', ['X']],
            ['Acme', ['A']],
        ]);
    });

    it('returns nothing for no jobs', () => {
        expect(groupJobsByCompany([])).toEqual([]);
    });
});
