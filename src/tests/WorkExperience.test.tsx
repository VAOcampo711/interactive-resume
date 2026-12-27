import { render, screen, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import WorkExperience from '../components/WorkExperience';
import type { Job } from '../types/resume';

const mockWorkExperienceData: Job[] = [
    {
        company: "Foster Moore - The registry people®",
        role: "Software Configuration Developer",
        period: "Sep 2025 – Present",
        details: [
            "Moved to Global Support Services: Helping maintain and provide fixes for existing business registers",
            "Part of release process for software updates and fixes for registers"
        ]
    },
    {
        company: "",
        role: "Junior Software Developer",
        period: "Nov 2023 – Aug 2025",
        details: [
            "Continued work on the CIPA upgrade project",
            "Became confident in using Groovy alongside Verne"
        ]
    },
    {
        company: "Doorknock",
        role: "Intern Software Developer",
        period: "Jul 2022 – Sep 2022",
        details: [
            "Assisted in building an MVP to validate the company's product concept",
            "Partnered with developers to convert UX designs into working website features"
        ]
    }
];

describe('WorkExperience Component', () => {
    // Test Case 1: Component renders with correct heading
    it('renders work experience section with correct heading', () => {
        render(<WorkExperience data={mockWorkExperienceData} />);

        const heading = screen.getByRole('heading', { level: 2 });
        expect(heading).toBeInTheDocument();
        expect(heading).toHaveTextContent('Work Experience');
    });

    // Test Case 2: Groups jobs by company correctly
    it('groups jobs by company name correctly', () => {
        render(<WorkExperience data={mockWorkExperienceData} />);

        const companyHeadings = screen.getAllByRole('heading', { level: 3 });
        const headingTexts = companyHeadings.map(h => h.textContent);

        // Foster Moore should appear exactly once as a company heading
        expect(headingTexts.filter(t => t === 'Foster Moore - The registry people®')).toHaveLength(1);

        // Doorknock should appear exactly once as a separate company heading
        expect(headingTexts.filter(t => t === 'Doorknock')).toHaveLength(1);

        // Only two company groups should exist (empty-company job folds into Foster Moore)
        expect(companyHeadings).toHaveLength(2);

        // Both Foster Moore roles should be present in the document
        expect(screen.getByText('Software Configuration Developer')).toBeInTheDocument();
        expect(screen.getByText('Junior Software Developer')).toBeInTheDocument();
    });

    // Test Case 3: Displays job roles and periods
    it('displays job roles and periods correctly', () => {
        render(<WorkExperience data={mockWorkExperienceData} />);

        // All three roles should appear as h4 elements
        const roleHeadings = screen.getAllByRole('heading', { level: 4 });
        expect(roleHeadings).toHaveLength(3);

        const roleTitles = roleHeadings.map(h => h.textContent);
        expect(roleTitles).toContain('Software Configuration Developer');
        expect(roleTitles).toContain('Junior Software Developer');
        expect(roleTitles).toContain('Intern Software Developer');

        // All period strings should be present with correct styling
        const periods = [
            screen.getByText('Sep 2025 – Present'),
            screen.getByText('Nov 2023 – Aug 2025'),
            screen.getByText('Jul 2022 – Sep 2022'),
        ];
        periods.forEach(p => {
            expect(p).toBeInTheDocument();
            expect(p).toHaveClass('text-sm', 'text-gray-500', 'dark:text-gray-400');
        });
    });

    // Test Case 4: Renders job details as list items
    it('renders job details as unordered list items', () => {
        const { container } = render(<WorkExperience data={mockWorkExperienceData} />);

        // All detail strings should be present as <li> elements
        const allDetails = mockWorkExperienceData.flatMap(job => job.details);
        allDetails.forEach(detail => {
            expect(screen.getByText(detail)).toBeInTheDocument();
            expect(screen.getByText(detail).tagName).toBe('LI');
        });

        // Every <ul> should carry the list-disc, list-outside and pl-5 classes
        const lists = container.querySelectorAll('ul');
        expect(lists.length).toBeGreaterThan(0);
        lists.forEach(ul => {
            expect(ul).toHaveClass('list-disc', 'list-outside', 'pl-5');
        });
    });

    // Test Case 5: Applies correct styling and layout classes
    it('applies correct styling and layout classes', () => {
        const { container } = render(<WorkExperience data={mockWorkExperienceData} />);

        // Section has correct background and responsive padding
        const section = container.querySelector('section');
        expect(section).toHaveClass('py-8', 'sm:py-12');
        expect(section).toHaveClass('bg-white', 'dark:bg-gray-900');

        // Company headings have blue border-bottom styling
        const companyHeadings = screen.getAllByRole('heading', { level: 3 });
        companyHeadings.forEach(heading => {
            expect(heading).toHaveClass('border-b-2', 'border-blue-600');
        });

        // Individual job entries have blue left-border styling
        const jobCards = container.querySelectorAll('.border-l-4');
        expect(jobCards).toHaveLength(3);
        jobCards.forEach(card => {
            expect(card).toHaveClass('border-l-4', 'border-blue-600');
        });
    });

    // Test Case 6: Handles empty work experience array
    it('handles empty work experience array', () => {
        render(<WorkExperience data={[]} />);

        // Should not crash and the section heading should still render
        expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Work Experience');

        // No company or role headings should be present
        expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
        expect(screen.queryByRole('heading', { level: 4 })).not.toBeInTheDocument();
    });

    // Test Case 7: Handles single job entry correctly
    it('handles single job entry correctly', () => {
        const singleJob = [mockWorkExperienceData[0]];
        render(<WorkExperience data={singleJob} />);

        // Exactly one company group and one role heading
        expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1);
        expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(1);

        expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
            'Foster Moore - The registry people®'
        );
        expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent(
            'Software Configuration Developer'
        );

        // Only details from the single job should be present
        mockWorkExperienceData[0].details.forEach(detail => {
            expect(screen.getByText(detail)).toBeInTheDocument();
        });

        // Details from other jobs should not appear
        expect(screen.queryByText('Continued work on the CIPA upgrade project')).not.toBeInTheDocument();
        expect(screen.queryByText("Assisted in building an MVP to validate the company's product concept")).not.toBeInTheDocument();
    });

    it('nests multiple consecutive empty-company roles under the preceding company in order', () => {
        const multiRoleData: Job[] = [
            { company: 'Acme Corp', role: 'Senior Engineer', period: '2025 – Present', details: ['Led platform'] },
            { company: '', role: 'Software Engineer', period: '2023 – 2025', details: ['Built APIs'] },
            { company: '   ', role: 'Graduate Engineer', period: '2022 – 2023', details: ['Wrote tests'] },
            { company: 'Beta Ltd', role: 'Intern', period: '2021', details: ['Prototyped UI'] },
        ];
        render(<WorkExperience data={multiRoleData} />);

        const headings = screen.getAllByRole('heading', { level: 3 });
        expect(headings.map(h => h.textContent)).toEqual(['Acme Corp', 'Beta Ltd']);

        const acmeRoles = within(headings[0].parentElement!).getAllByRole('heading', { level: 4 });
        expect(acmeRoles.map(h => h.textContent)).toEqual([
            'Senior Engineer',
            'Software Engineer',
            'Graduate Engineer',
        ]);

        const betaRoles = within(headings[1].parentElement!).getAllByRole('heading', { level: 4 });
        expect(betaRoles.map(h => h.textContent)).toEqual(['Intern']);
    });

    it('groups consecutive jobs with the same explicit company name together', () => {
        const repeatedCompanyData: Job[] = [
            { company: 'Acme Corp', role: 'Lead Developer', period: '2024 – Present', details: ['Led team'] },
            { company: 'Acme Corp', role: 'Developer', period: '2022 – 2024', details: ['Shipped features'] },
        ];
        render(<WorkExperience data={repeatedCompanyData} />);

        const companyHeadings = screen.getAllByRole('heading', { level: 3 });
        expect(companyHeadings).toHaveLength(1);
        expect(companyHeadings[0]).toHaveTextContent('Acme Corp');

        const roles = within(companyHeadings[0].parentElement!).getAllByRole('heading', { level: 4 });
        expect(roles.map(r => r.textContent)).toEqual(['Lead Developer', 'Developer']);
    });

    it('creates separate company groups when returning to a previous company', () => {
        const boomerangData: Job[] = [
            { company: 'Acme Corp', role: 'Principal Engineer', period: '2025 – Present', details: ['Returned to lead'] },
            { company: 'Beta Ltd', role: 'Senior Engineer', period: '2023 – 2025', details: ['Worked elsewhere'] },
            { company: 'Acme Corp', role: 'Engineer', period: '2021 – 2023', details: ['First stint'] },
        ];
        render(<WorkExperience data={boomerangData} />);

        const companyHeadings = screen.getAllByRole('heading', { level: 3 });
        expect(companyHeadings.map(h => h.textContent)).toEqual(['Acme Corp', 'Beta Ltd', 'Acme Corp']);

        expect(within(companyHeadings[0].parentElement!).getByRole('heading', { level: 4 })).toHaveTextContent('Principal Engineer');
        expect(within(companyHeadings[1].parentElement!).getByRole('heading', { level: 4 })).toHaveTextContent('Senior Engineer');
        expect(within(companyHeadings[2].parentElement!).getByRole('heading', { level: 4 })).toHaveTextContent('Engineer');
    });

    it('handles a job with an empty details array gracefully', () => {
        const { container } = render(
            <WorkExperience
                data={[{ company: 'Acme Corp', role: 'Contractor', period: '2024', details: [] }]}
            />
        );

        expect(container.querySelector('section#work')).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 4, name: 'Contractor' })).toBeInTheDocument();
        expect(container.querySelectorAll('li')).toHaveLength(0);
    });

    describe('durations', () => {
        // "Present" is worked out from today's date, so fix it at 27 Dec 2026
        beforeEach(() => {
            vi.useFakeTimers({ toFake: ['Date'] });
            vi.setSystemTime(new Date(2026, 11, 27));
        });
        afterEach(() => {
            vi.useRealTimers();
        });

        const getPeriod = (period: string) => screen.getByText(period);

        it('shows how long each role lasted, with the full words for screen readers', () => {
            render(<WorkExperience data={mockWorkExperienceData} />);

            const current = getPeriod('Sep 2025 – Present');
            expect(current).toHaveTextContent('Sep 2025 – Present · 1 yr 4 mos, 1 year 4 months');
            expect(within(current).getByText('· 1 yr 4 mos')).toHaveAttribute('aria-hidden', 'true');
            expect(within(current).getByText(', 1 year 4 months')).toHaveClass('sr-only', 'select-none');

            expect(getPeriod('Nov 2023 – Aug 2025')).toHaveTextContent('· 1 yr 10 mos');
            expect(getPeriod('Jul 2022 – Sep 2022')).toHaveTextContent('· 3 mos');
        });

        it('shows the total time at a company with several roles, and none for a single role', () => {
            render(<WorkExperience data={mockWorkExperienceData} />);

            const [fosterMoore, doorknock] = screen.getAllByRole('heading', { level: 3 });
            // Nov 2023 to Dec 2026
            const total = within(fosterMoore.parentElement!).getByText('3 yrs 2 mos in total');
            expect(total).toHaveAttribute('aria-hidden', 'true');
            expect(within(fosterMoore.parentElement!).getByText('3 years 2 months in total')).toHaveClass(
                'sr-only',
                'select-none'
            );

            expect(within(doorknock.parentElement!).queryByText(/in total/)).not.toBeInTheDocument();
        });

        it('leaves the duration out when a period cannot be read', () => {
            const data: Job[] = [
                { company: 'Acme Corp', role: 'Engineer', period: '2024 – Present', details: ['Built APIs'] },
                { company: '', role: 'Graduate', period: 'Jan 2023 – Dec 2023', details: ['Wrote tests'] },
            ];
            render(<WorkExperience data={data} />);

            expect(getPeriod('2024 – Present')).toHaveTextContent(/^2024 – Present$/);
            expect(getPeriod('Jan 2023 – Dec 2023')).toHaveTextContent('· 1 yr');
            // One unreadable period would make the company total wrong, so it isn't shown
            expect(screen.queryByText(/in total/)).not.toBeInTheDocument();
        });
    });

    describe('skill highlighting', () => {
        const highlightData: Job[] = [
            {
                company: 'Acme Corp',
                role: 'Developer',
                period: '2024 – Present',
                details: ['Wrote MongoDB scripts and mongodb fixes', 'Reviewed pull requests', 'Wrote JavaScript tools']
            },
            { company: '', role: 'Graduate', period: '2023 – 2024', details: ['Wrote Gherkin tests'] },
        ];

        const getBullet = (text: string) =>
            screen.getAllByRole('listitem').find(li => li.textContent === text)!;
        const getRole = (role: string) => screen.getByRole('heading', { level: 4, name: role }).parentElement!;

        it('marks every mention of the skill in matching bullets', () => {
            render(<WorkExperience data={highlightData} highlight="MongoDB" />);

            const bullet = getBullet('Wrote MongoDB scripts and mongodb fixes');
            expect(Array.from(bullet.querySelectorAll('mark')).map(mark => mark.textContent)).toEqual(['MongoDB', 'mongodb']);
            expect(bullet).toHaveAttribute('data-skill-match', 'true');
            expect(bullet).not.toHaveClass('opacity-50');
        });

        it('fades the other bullets in a matching role and whole roles with no matches', () => {
            render(<WorkExperience data={highlightData} highlight="MongoDB" />);

            expect(getBullet('Reviewed pull requests')).toHaveClass('opacity-50', 'print:opacity-100');
            expect(getBullet('Reviewed pull requests')).not.toHaveAttribute('data-skill-match');
            expect(getRole('Developer')).not.toHaveClass('opacity-50');

            // The non-matching role fades as a whole, so its bullets aren't faded twice
            expect(getRole('Graduate')).toHaveClass('opacity-50');
            expect(getBullet('Wrote Gherkin tests')).not.toHaveClass('opacity-50');
        });

        it('matches whole words only', () => {
            const { container } = render(<WorkExperience data={highlightData} highlight="Java" />);

            expect(container.querySelectorAll('mark')).toHaveLength(0);
            expect(container.querySelectorAll('[data-skill-match]')).toHaveLength(0);
        });

        it('renders plain text with nothing faded when no skill is highlighted', () => {
            const { container } = render(<WorkExperience data={highlightData} highlight={null} />);

            expect(container.querySelectorAll('mark')).toHaveLength(0);
            expect(container.querySelectorAll('.opacity-50')).toHaveLength(0);
            expect(container.querySelectorAll('[data-skill-match]')).toHaveLength(0);
        });
    });
});
