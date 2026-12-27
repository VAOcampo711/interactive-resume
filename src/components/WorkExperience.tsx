import type { Job } from "../types/resume";
import { mentionsSkill } from "../lib/skillMatch";
import { DIMMED_CLASS } from "../lib/highlightStyles";
import { formatDuration, monthsInPeriod, totalMonths } from "../lib/duration";
import HighlightedText from "./HighlightedText";

type WorkExperienceProps = {
    data: Job[];
    // Skill to highlight: bullets that mention it are marked, everything else fades
    highlight?: string | null;
};

export default function WorkExperience({ data, highlight = null }: Readonly<WorkExperienceProps>) {
    // Group jobs by company
    const groupedJobs: { company: string; jobs: Job[] }[] = [];
    let currentCompany = '';
    let currentGroup: Job[] = [];

    data.forEach((job) => {
        const company = job.company.trim();
        if (company && company !== currentCompany) {
            if (currentGroup.length > 0) {
                groupedJobs.push({ company: currentCompany, jobs: currentGroup });
            }
            currentCompany = company;
            currentGroup = [job];
        } else {
            currentGroup.push(job);
        }
    });

    if (currentGroup.length > 0) {
        groupedJobs.push({ company: currentCompany, jobs: currentGroup });
    }

    // "Present" counts up to the visitor's current month
    const now = new Date();

    return (
        <section id="work" className="py-8 sm:py-12 bg-white dark:bg-gray-900">
            <div className="w-full max-w-5xl mx-auto px-4 sm:px-6">
                <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 dark:text-white mb-6 sm:mb-8">
                    Work Experience
                </h2>
                <div className="space-y-8 sm:space-y-12">
                    {groupedJobs.map((group) => {
                        // Time at the company, shown only when it spans several roles
                        const companyMonths =
                            group.jobs.length > 1 ? totalMonths(group.jobs.map((job) => job.period), now) : null;
                        const companyTotal = companyMonths === null ? null : formatDuration(companyMonths);
                        return (
                            <div key={`${group.company}-${group.jobs[0].period}`} className="space-y-4 sm:space-y-6">
                                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white border-b-2 border-blue-600 pb-2">
                                    {group.company}
                                </h3>
                                {companyTotal && (
                                    // Pulled up towards the heading, against the group's spacing
                                    <p className="-mt-2 sm:-mt-4 text-sm text-gray-500 dark:text-gray-400">
                                        <span aria-hidden="true">{companyTotal.short} in total</span>
                                        <span className="sr-only select-none">{companyTotal.long} in total</span>
                                    </p>
                                )}
                                <div className="space-y-4 sm:space-y-6 ml-0 sm:ml-4">
                                    {group.jobs.map((job) => {
                                        const roleMonths = monthsInPeriod(job.period, now);
                                        const roleDuration = roleMonths === null ? null : formatDuration(roleMonths);
                                        const matches = job.details.map((d) => highlight !== null && mentionsSkill(d, highlight));
                                        // Fade a role with no matches as a whole, rather than each of its bullets
                                        const isRoleDimmed = highlight !== null && !matches.includes(true);
                                        return (
                                            <div
                                                key={`${job.role}-${job.period}`}
                                                className={`border-l-4 border-blue-600 pl-4 print:break-inside-avoid ${isRoleDimmed ? DIMMED_CLASS : ''}`}
                                            >
                                                <h4 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-200">
                                                    {job.role}
                                                </h4>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    {job.period}
                                                    {roleDuration && (
                                                        <>
                                                            <span aria-hidden="true"> · {roleDuration.short}</span>
                                                            <span className="sr-only select-none">, {roleDuration.long}</span>
                                                        </>
                                                    )}
                                                </p>
                                                <ul className="list-disc list-outside pl-5 mt-2 text-sm sm:text-base text-gray-700 dark:text-gray-300 space-y-1">
                                                    {job.details.map((d, index) => (
                                                        <li
                                                            key={d}
                                                            data-skill-match={matches[index] || undefined}
                                                            className={highlight !== null && !isRoleDimmed && !matches[index] ? DIMMED_CLASS : undefined}
                                                        >
                                                            <HighlightedText text={d} skill={matches[index] ? highlight : null} />
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
