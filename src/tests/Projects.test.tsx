import { render, screen, within } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Projects from '../components/Projects';
import type { Project } from '../types/resume';

const mockProjectsData: Project[] = [
    {
        title: 'Interactive Resume',
        description: 'This website!',
        github: 'https://github.com/VAOcampo711/interactive-resume'
    },
    {
        title: 'E-commerce Platform',
        description: 'A full-stack e-commerce solution built with React and Node.js',
        github: 'https://github.com/VAOcampo711/ecommerce-platform'
    },
    {
        title: 'Data Analysis Tool',
        description: 'Python-based tool for analyzing large datasets with visualization features'
        // No GitHub link for this project
    }
];

describe('Projects Component', () => {
    it('renders projects section with correct heading', () => {
        render(<Projects data={mockProjectsData} />);

        expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Projects');
    });

    it('renders all projects with their titles and descriptions', () => {
        render(<Projects data={mockProjectsData} />);

        expect(screen.getByText('Interactive Resume')).toBeInTheDocument();
        expect(screen.getByText('E-commerce Platform')).toBeInTheDocument();
        expect(screen.getByText('Data Analysis Tool')).toBeInTheDocument();

        expect(screen.getByText('This website!')).toBeInTheDocument();
        expect(screen.getByText('A full-stack e-commerce solution built with React and Node.js')).toBeInTheDocument();
        expect(screen.getByText('Python-based tool for analyzing large datasets with visualization features')).toBeInTheDocument();
    });

    it('renders GitHub links with accessible labels and security attributes', () => {
        render(<Projects data={mockProjectsData} />);

        const githubLinks = screen.getAllByText('View on GitHub');
        expect(githubLinks).toHaveLength(2);

        expect(githubLinks[0]).toHaveAttribute('href', 'https://github.com/VAOcampo711/interactive-resume');
        expect(githubLinks[0]).toHaveAttribute('target', '_blank');
        expect(githubLinks[0]).toHaveAttribute('rel', 'noopener noreferrer');
        // Accessible name starts with the visible text so voice control can match it
        expect(githubLinks[0]).toHaveAccessibleName('View on GitHub: Interactive Resume');
        expect(githubLinks[0]).not.toHaveAttribute('aria-label');

        expect(githubLinks[1]).toHaveAttribute('href', 'https://github.com/VAOcampo711/ecommerce-platform');
        expect(githubLinks[1]).toHaveAttribute('target', '_blank');
        expect(githubLinks[1]).toHaveAttribute('rel', 'noopener noreferrer');
        expect(githubLinks[1]).toHaveAccessibleName('View on GitHub: E-commerce Platform');
    });

    it('does not render GitHub link for projects without github property', () => {
        const projectWithoutGithub = mockProjectsData.find(p => p.title === 'Data Analysis Tool');
        render(<Projects data={[projectWithoutGithub!]} />);

        expect(screen.queryByText('View on GitHub')).not.toBeInTheDocument();
    });

    it('renders empty state when no projects provided', () => {
        render(<Projects data={[]} />);

        expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Projects');
        expect(screen.queryByText('View on GitHub')).not.toBeInTheDocument();
    });

    it('applies correct CSS classes for layout and styling', () => {
        const { container } = render(<Projects data={mockProjectsData} />);

        const section = container.querySelector('section');
        expect(section).toHaveClass('py-8', 'sm:py-12', 'bg-gray-50', 'dark:bg-gray-800');

        const gridContainer = container.querySelector('.grid');
        expect(gridContainer).toHaveClass('grid', 'grid-cols-1', 'md:grid-cols-2', 'gap-4', 'sm:gap-6');

        const projectCards = container.querySelectorAll('.motion-safe\\:hover\\:scale-105');
        expect(projectCards).toHaveLength(3);
    });

    it('applies reduced-motion-safe hover effects and transitions to project cards', () => {
        const { container } = render(<Projects data={mockProjectsData} />);

        const projectCards = container.querySelectorAll('.transition-transform');
        expect(projectCards).toHaveLength(3);

        projectCards.forEach(card => {
            expect(card).toHaveClass('motion-safe:hover:scale-105', 'transition-transform');
        });
    });

    it('renders project titles with correct heading level and styling', () => {
        render(<Projects data={mockProjectsData} />);

        const projectTitles = screen.getAllByRole('heading', { level: 3 });
        expect(projectTitles).toHaveLength(3);

        projectTitles.forEach(title => {
            expect(title).toHaveClass('text-base', 'sm:text-lg', 'font-semibold', 'text-gray-800', 'dark:text-gray-200');
        });
    });

    it('renders GitHub links with hover effects', () => {
        render(<Projects data={mockProjectsData} />);

        const githubLinks = screen.getAllByText('View on GitHub');
        githubLinks.forEach(link => {
            expect(link).toHaveClass('hover:underline');
            expect(link).toHaveClass('text-blue-600', 'dark:text-blue-400');
        });
    });

    it('handles single project correctly', () => {
        const singleProject = [mockProjectsData[0]];
        render(<Projects data={singleProject} />);

        expect(screen.getByText('Interactive Resume')).toBeInTheDocument();
        expect(screen.getByText('This website!')).toBeInTheDocument();
        expect(screen.getByText('View on GitHub')).toBeInTheDocument();

        expect(screen.queryByText('E-commerce Platform')).not.toBeInTheDocument();
        expect(screen.queryByText('Data Analysis Tool')).not.toBeInTheDocument();
    });

    it('renders section with id="projects" and scopes GitHub links to their own project cards', () => {
        const { container } = render(<Projects data={mockProjectsData} />);

        expect(container.querySelector('section#projects')).toBeInTheDocument();

        const interactiveCard = screen.getByRole('heading', { level: 3, name: 'Interactive Resume' }).parentElement!;
        expect(within(interactiveCard).getByRole('link')).toHaveAttribute(
            'href',
            'https://github.com/VAOcampo711/interactive-resume'
        );

        const noGithubCard = screen.getByRole('heading', { level: 3, name: 'Data Analysis Tool' }).parentElement!;
        expect(within(noGithubCard).queryByRole('link')).not.toBeInTheDocument();
    });

    it('does not render GitHub link when github is an empty string', () => {
        render(
            <Projects
                data={[{ title: 'Internal Tool', description: 'Private project', github: '' }]}
            />
        );

        expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    describe('tech, demo links and images', () => {
        const richProject: Project = {
            title: 'Portfolio',
            description: 'A site built with React',
            tech: ['React', 'TypeScript', 'GitHub Actions'],
            github: 'https://github.com/jane/portfolio',
            demo: 'https://jane.example.com',
            image: '/assets/projects/portfolio.png',
        };

        it('lists the tech used as tags', () => {
            render(<Projects data={[richProject]} />);

            const techList = screen.getByRole('list', { name: 'Built with' });
            expect(within(techList).getAllByRole('listitem').map(li => li.textContent)).toEqual([
                'React',
                'TypeScript',
                'GitHub Actions',
            ]);
        });

        it('leaves out the tech list when there is none', () => {
            render(<Projects data={[{ ...richProject, tech: [] }, { title: 'Other', description: 'No tech' }]} />);

            expect(screen.queryByRole('list', { name: 'Built with' })).not.toBeInTheDocument();
        });

        it('links to the live site before GitHub, with accessible names and printed addresses', () => {
            render(<Projects data={[richProject]} />);

            const links = screen.getAllByRole('link');
            expect(links.map(link => link.textContent)).toEqual(['Live site: Portfolio', 'View on GitHub: Portfolio']);
            expect(links[0]).toHaveAttribute('href', 'https://jane.example.com');
            expect(links[0]).toHaveAttribute('target', '_blank');
            expect(links[0]).toHaveAttribute('rel', 'noopener noreferrer');
            expect(links[0]).toHaveAccessibleName('Live site: Portfolio');
            links.forEach(link => expect(link).toHaveClass('print-url'));
        });

        it('shows a lazily loaded screenshot when the project has an image', () => {
            render(<Projects data={[richProject, { title: 'Other', description: 'No image' }]} />);

            const images = screen.getAllByRole('img');
            expect(images).toHaveLength(1);
            expect(images[0]).toHaveAttribute('src', '/assets/projects/portfolio.png');
            expect(images[0]).toHaveAttribute('alt', 'Screenshot of Portfolio');
            expect(images[0]).toHaveAttribute('loading', 'lazy');
        });
    });

    describe('skill highlighting', () => {
        const projects: Project[] = [
            { title: 'Portfolio', description: 'Built with React', tech: ['React', 'GitHub Actions'] },
            { title: 'Scripts', description: 'Python tooling', tech: ['Python'] },
        ];
        const getCard = (title: string) => screen.getByRole('heading', { level: 3, name: title }).parentElement!;

        it('outlines and marks matching projects and fades the rest', () => {
            render(<Projects data={projects} highlight="React" />);

            const portfolio = getCard('Portfolio');
            expect(portfolio).toHaveAttribute('data-skill-match', 'true');
            expect(portfolio).toHaveClass('ring-2');
            expect(Array.from(portfolio.querySelectorAll('mark')).map(mark => mark.textContent)).toEqual(['React']);
            // Printed as a normal grey tag
            expect(within(portfolio).getByText('React', { selector: 'li' })).toHaveClass('bg-yellow-200', 'print:bg-gray-100');
            expect(within(portfolio).getByText('GitHub Actions', { selector: 'li' })).not.toHaveClass('bg-yellow-200');

            const scripts = getCard('Scripts');
            expect(scripts).not.toHaveAttribute('data-skill-match');
            expect(scripts).toHaveClass('opacity-50', 'print:opacity-100');
        });

        it('matches a project through its tech list alone', () => {
            render(<Projects data={projects} highlight="GitHub" />);

            expect(getCard('Portfolio')).toHaveAttribute('data-skill-match', 'true');
            expect(within(getCard('Portfolio')).getByText('GitHub Actions', { selector: 'li' })).toHaveClass('bg-yellow-200');
            expect(getCard('Portfolio').querySelector('mark')).not.toBeInTheDocument();
        });

        it('neither outlines nor fades anything when no skill is highlighted', () => {
            render(<Projects data={projects} />);

            [getCard('Portfolio'), getCard('Scripts')].forEach(card => {
                expect(card).not.toHaveClass('ring-2');
                expect(card).not.toHaveClass('opacity-50');
            });
        });
    });
});
