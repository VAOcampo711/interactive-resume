import { render, screen, within } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Contact from '../components/Contact';
import type { ContactInfo } from '../types/resume';

const mockContactData: ContactInfo = {
    email: 'jane.doe@example.com',
    mobile: '+64 21 555 0100',
    linkedin: 'https://www.linkedin.com/in/jane-doe',
    github: 'https://github.com/janedoe'
};

// Each contact method is a list item with a label ("Email") above its link
const getMethod = (label: string) => screen.getByText(label, { selector: 'p' }).closest('li')!;
const queryMethod = (label: string) => screen.queryByText(label, { selector: 'p' })?.closest('li') ?? null;
const getLink = (label: string) => within(getMethod(label)).getByRole('link');

describe('Contact Component', () => {
    it('renders contact section with correct heading', () => {
        render(<Contact data={mockContactData} />);

        expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Contact');
        expect(screen.getByText('Feel free to reach out via')).toBeInTheDocument();
    });

    it('renders all contact links with correct href attributes', () => {
        render(<Contact data={mockContactData} />);

        expect(getLink('Email')).toHaveAttribute('href', 'mailto:jane.doe@example.com');
        expect(getLink('Mobile')).toHaveAttribute('href', 'tel:+64215550100');
        expect(getLink('LinkedIn')).toHaveAttribute('href', 'https://www.linkedin.com/in/jane-doe');
        expect(getLink('GitHub')).toHaveAttribute('href', 'https://github.com/janedoe');
    });

    it('shows the actual details, with links trimmed to a readable address', () => {
        render(<Contact data={mockContactData} />);

        expect(screen.getByRole('link', { name: 'jane.doe@example.com' })).toBe(getLink('Email'));
        expect(screen.getByRole('link', { name: '+64 21 555 0100' })).toBe(getLink('Mobile'));
        expect(screen.getByRole('link', { name: 'linkedin.com/in/jane-doe' })).toBe(getLink('LinkedIn'));
        expect(screen.getByRole('link', { name: 'github.com/janedoe' })).toBe(getLink('GitHub'));
    });

    it('offers copy buttons for the email address and mobile number only', () => {
        render(<Contact data={mockContactData} />);

        expect(within(getMethod('Email')).getByRole('button', { name: 'Copy email address' })).toBeInTheDocument();
        expect(within(getMethod('Mobile')).getByRole('button', { name: 'Copy mobile number' })).toBeInTheDocument();
        expect(within(getMethod('LinkedIn')).queryByRole('button')).not.toBeInTheDocument();
        expect(within(getMethod('GitHub')).queryByRole('button')).not.toBeInTheDocument();
    });

    it('conditionally renders GitHub link when provided', () => {
        const dataWithoutGithub = { ...mockContactData };
        delete dataWithoutGithub.github;

        const { rerender } = render(<Contact data={dataWithoutGithub} />);

        expect(queryMethod('GitHub')).not.toBeInTheDocument();

        rerender(<Contact data={mockContactData} />);

        expect(getLink('GitHub')).toBeInTheDocument();
    });

    it('sets target="_blank" and rel="noopener noreferrer" on external links', () => {
        render(<Contact data={mockContactData} />);

        const linkedinLink = getLink('LinkedIn');
        expect(linkedinLink).toHaveAttribute('target', '_blank');
        expect(linkedinLink).toHaveAttribute('rel', 'noopener noreferrer');

        const githubLink = getLink('GitHub');
        expect(githubLink).toHaveAttribute('target', '_blank');
        expect(githubLink).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('does not add target="_blank" to mailto and tel links', () => {
        render(<Contact data={mockContactData} />);

        expect(getLink('Email')).not.toHaveAttribute('target');
        expect(getLink('Mobile')).not.toHaveAttribute('target');
    });

    it('applies hover effects to contact links', () => {
        render(<Contact data={mockContactData} />);

        expect(getLink('Email')).toHaveClass('hover:underline');
    });

    it('updates external links when data changes', () => {
        const updatedData = {
            ...mockContactData,
            linkedin: 'https://www.linkedin.com/in/updated-profile'
        };

        const { rerender } = render(<Contact data={mockContactData} />);
        rerender(<Contact data={updatedData} />);

        const linkedinLink = getLink('LinkedIn');
        expect(linkedinLink).toHaveAttribute('href', 'https://www.linkedin.com/in/updated-profile');
        expect(linkedinLink).toHaveTextContent('linkedin.com/in/updated-profile');
        expect(linkedinLink).toHaveAttribute('target', '_blank');
        expect(linkedinLink).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('renders section with id="contact" and includes DownloadButtons', () => {
        const { container } = render(<Contact data={mockContactData} />);

        expect(container.querySelector('section#contact')).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 3, name: 'Download Resume' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /download pdf/i })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /download word/i })).toBeInTheDocument();
    });

    it('does not render GitHub link when github is an empty string', () => {
        render(<Contact data={{ ...mockContactData, github: '' }} />);

        expect(queryMethod('GitHub')).not.toBeInTheDocument();
    });

    it('strips all whitespace characters when building the tel href', () => {
        render(<Contact data={{ ...mockContactData, mobile: ' +64\t21  555\n0199 ' }} />);

        expect(getLink('Mobile')).toHaveAttribute('href', 'tel:+64215550199');
    });

    it('keeps a trailing slash out of the displayed address', () => {
        render(<Contact data={{ ...mockContactData, github: 'http://github.com/janedoe/' }} />);

        expect(getLink('GitHub')).toHaveTextContent(/^github\.com\/janedoe$/);
    });
});
