import type { Job } from '../types/resume';

export type CompanyJobs = { company: string; jobs: Job[] };

// Consecutive roles at the same company, in order. A blank company continues the one above.
export function groupJobsByCompany(jobs: Job[]): CompanyJobs[] {
    const groups: CompanyJobs[] = [];
    for (const job of jobs) {
        const company = job.company.trim();
        const current = groups.at(-1);
        if (current && (!company || company === current.company)) {
            current.jobs.push(job);
        } else {
            groups.push({ company, jobs: [job] });
        }
    }
    return groups;
}
