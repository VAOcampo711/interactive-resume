import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import App from '../App';
import resume from '../data/resume.json';
import { fillExperience } from '../lib/experience';
import { countSkillMentions } from '../lib/skillMatch';

const skillsSection = () => document.getElementById('skills')!;
const highlightedPlaces = () => document.querySelectorAll('[data-skill-match]');

describe('App Component', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        window.history.replaceState(null, '', '/');
        document.documentElement.classList.remove('dark');
    });

    it('renders without crashing', () => {
        expect(() => render(<App />)).not.toThrow();
    });

    it('renders all main sections', () => {
        render(<App />);

        expect(document.getElementById('introduction')).toBeInTheDocument();
        expect(document.getElementById('work')).toBeInTheDocument();
        expect(document.getElementById('education')).toBeInTheDocument();
        expect(document.getElementById('skills')).toBeInTheDocument();
        expect(document.getElementById('projects')).toBeInTheDocument();
        expect(document.getElementById('contact')).toBeInTheDocument();
    });

    it('renders sticky navigation bar with the resume name', () => {
        const { container } = render(<App />);

        const navbar = container.querySelector('nav');
        expect(navbar).toBeInTheDocument();
        expect(navbar).toHaveClass('sticky', 'top-0');
        expect(navbar).toHaveTextContent(resume.introduction.name);
    });

    it('renders full-width main landmark', () => {
        const { container } = render(<App />);

        const main = container.querySelector('main');
        expect(main).toBeInTheDocument();
        expect(main).toHaveClass('w-full');
    });

    it('applies base layout and dark mode classes to root wrapper', () => {
        const { container } = render(<App />);

        const rootDiv = container.firstChild as HTMLElement;
        expect(rootDiv).toHaveClass(
            'bg-gray-50',
            'dark:bg-gray-900',
            'text-gray-900',
            'dark:text-gray-100',
            'min-h-screen'
        );
    });

    it('passes resume.json data to all components correctly', () => {
        render(<App />);

        // This renders the real resume.json, where text can legitimately appear more than once
        // (e.g. a skill listed in two categories), so check for at least one match
        const expectRendered = (text: string) => expect(screen.getAllByText(text).length).toBeGreaterThan(0);

        expect(screen.getByRole('heading', { level: 1, name: resume.introduction.name })).toBeInTheDocument();
        expectRendered(resume.workExperience[0].company);
        expectRendered(resume.education[0].institution);
        expectRendered(resume.skills[0].skills[0]);
        expectRendered(resume.projects[0].title);
        expect(screen.getByRole('link', { name: resume.contact.email })).toHaveAttribute(
            'href',
            `mailto:${resume.contact.email}`
        );
    });

    it('fills in the years of experience in the summary', () => {
        render(<App />);

        const summary = fillExperience(resume.introduction.summary, resume.workExperience, new Date());
        expect(document.getElementById('introduction')).toHaveTextContent(summary);
        expect(document.getElementById('introduction')).not.toHaveTextContent('{');
    });

    it('renders sections in the exact order linked by the navbar', () => {
        const { container } = render(<App />);

        const sectionIds = Array.from(container.querySelectorAll('main > section')).map(s => s.id);
        expect(sectionIds).toEqual(['introduction', 'work', 'education', 'skills', 'projects', 'contact']);
    });

    it('scrolls to a real section and updates active nav state when a nav button is clicked', () => {
        const scrollToMock = vi.fn();
        Object.defineProperty(window, 'scrollTo', { value: scrollToMock, writable: true, configurable: true });

        render(<App />);

        const projectsButton = screen.getByRole('button', { name: 'Projects' });
        fireEvent.click(projectsButton);

        expect(projectsButton).toHaveAttribute('aria-current', 'true');
        expect(scrollToMock).toHaveBeenCalledTimes(1);
    });

    it('maintains a clear heading hierarchy and renders CV download links', () => {
        render(<App />);

        expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
        expect(screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)).toEqual([
            'Work Experience',
            'Education',
            'Core Technical Skills',
            'Personal Projects',
            'Contact',
        ]);
        expect(screen.getByRole('link', { name: /download pdf/i })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /download word/i })).toBeInTheDocument();
    });

    it('lets keyboard users skip straight to the main content', () => {
        render(<App />);

        const skipLink = screen.getByRole('link', { name: 'Skip to content' });
        expect(skipLink).toHaveAttribute('href', '#main');
        expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
        expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1');
    });

    it('puts the theme toggle in the navbar', () => {
        const { container } = render(<App />);

        expect(container.querySelector('nav')).toContainElement(screen.getByRole('button', { name: 'Dark mode' }));
    });

    it('highlights where a skill is used, shares it in the URL and clears it', () => {
        render(<App />);
        expect(highlightedPlaces()).toHaveLength(0);

        // Whichever skill resume.json mentions first, so content edits don't break this
        const skill = within(skillsSection()).getAllByRole('button')[0];
        const skillName = skill.textContent!;
        fireEvent.click(skill);

        expect(skill).toHaveAttribute('aria-pressed', 'true');
        expect(new URLSearchParams(window.location.search).get('skill')).toBe(skillName);
        expect(highlightedPlaces().length).toBeGreaterThan(0);
        expect(document.querySelectorAll('mark, .ring-2').length).toBeGreaterThan(0);
        const highlightStatus = screen.getAllByRole('status').find(el => el.textContent?.startsWith('Highlighting'));
        expect(highlightStatus).toHaveTextContent(`Highlighting ${skillName} in ${highlightedPlaces().length} place`);

        fireEvent.click(screen.getByRole('button', { name: 'Clear highlight' }));
        expect(skill).toHaveAttribute('aria-pressed', 'false');
        expect(highlightedPlaces()).toHaveLength(0);
        expect(window.location.search).toBe('');
    });

    it('opens with a skill highlighted when the URL names one', () => {
        render(<App />);
        const skillName = within(skillsSection()).getAllByRole('button')[0].textContent!;
        document.body.innerHTML = '';

        window.history.replaceState(null, '', `/?skill=${encodeURIComponent(skillName.toLowerCase())}`);
        render(<App />);

        expect(within(skillsSection()).getByRole('button', { name: skillName })).toHaveAttribute('aria-pressed', 'true');
        expect(highlightedPlaces().length).toBeGreaterThan(0);
    });

    it('only makes skills selectable when the page mentions them as whole words', () => {
        render(<App />);

        const selectableNames = new Set(
            within(skillsSection()).getAllByRole('button').map(button => button.textContent!)
        );
        const allSkills = resume.skills.flatMap(group => group.skills);

        allSkills.forEach(skill => {
            const isMentioned = countSkillMentions(skill, resume.workExperience, resume.projects) > 0;
            expect(selectableNames.has(skill), skill).toBe(isMentioned);
        });
    });
});
