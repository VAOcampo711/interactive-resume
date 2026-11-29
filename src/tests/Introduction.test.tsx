import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import Introduction from '../components/Introduction';
import type { Introduction as IntroType } from '../types/resume';
import { CV_FILES } from '../data/cvFiles';
import { trackCvDownload } from '../lib/analytics';

vi.mock('../lib/analytics', () => ({ trackCvDownload: vi.fn() }));

const mockIntroductionData: IntroType = {
    name: 'Vince Ocampo',
    headline: 'Software Developer',
    summary: 'Software developer with experience in configuration, full-stack development and automation testing.'
};

// jsdom can't follow links, so stop clicks from trying
const preventNavigation = (event: MouseEvent) => event.preventDefault();

describe('Introduction Component', () => {
    beforeEach(() => {
        vi.mocked(trackCvDownload).mockClear();
        document.addEventListener('click', preventNavigation);
    });

    afterEach(() => {
        document.removeEventListener('click', preventNavigation);
    });

    // Test Case 1: Component renders with correct structure
    it('renders introduction section with correct structure', () => {
        const { container } = render(<Introduction data={mockIntroductionData} />);

        const section = container.querySelector('section#introduction');
        expect(section).toBeInTheDocument();
        expect(section).toHaveClass('py-16', 'sm:py-20', 'bg-gray-50', 'dark:bg-gray-800');

        const innerContainer = container.querySelector('section#introduction > div');
        expect(innerContainer).toHaveClass('text-center');
    });

    // Test Case 2: Name is displayed correctly
    it('displays the name as main heading', () => {
        render(<Introduction data={mockIntroductionData} />);

        const heading = screen.getByRole('heading', { level: 1 });
        expect(heading).toBeInTheDocument();
        expect(heading).toHaveTextContent('Vince Ocampo');
        expect(heading).toHaveClass('font-extrabold', 'text-gray-900', 'dark:text-white');
    });

    // Test Case 3: Headline sits under the name, followed by the summary
    it('displays the headline and then the summary', () => {
        render(<Introduction data={mockIntroductionData} />);

        const headline = screen.getByText(mockIntroductionData.headline);
        const summary = screen.getByText(mockIntroductionData.summary);
        expect(headline.tagName).toBe('P');
        expect(summary.tagName).toBe('P');
        expect(summary).toHaveClass('text-gray-600', 'dark:text-gray-300', 'mt-4');
        expect(headline.compareDocumentPosition(summary) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    // Test Case 4: Responsive classes are applied
    it('applies responsive CSS classes correctly', () => {
        render(<Introduction data={mockIntroductionData} />);

        const heading = screen.getByRole('heading', { level: 1 });
        expect(heading).toHaveClass('text-3xl', 'sm:text-4xl', 'lg:text-5xl');

        expect(screen.getByText(mockIntroductionData.headline)).toHaveClass('text-lg', 'sm:text-xl');
        expect(screen.getByText(mockIntroductionData.summary)).toHaveClass('text-base', 'sm:text-lg');
    });

    // Test Case 5: Dark mode classes are present
    it('includes dark mode styling classes', () => {
        const { container } = render(<Introduction data={mockIntroductionData} />);

        const section = container.querySelector('section');
        expect(section).toHaveClass('dark:bg-gray-800');

        const heading = screen.getByRole('heading', { level: 1 });
        expect(heading).toHaveClass('dark:text-white');

        expect(screen.getByText(mockIntroductionData.headline)).toHaveClass('dark:text-blue-300');
        expect(screen.getByText(mockIntroductionData.summary)).toHaveClass('dark:text-gray-300');
    });

    // Test Case 6: Handles empty or missing data gracefully
    it('handles missing name, headline or summary gracefully', () => {
        const emptyData: IntroType = { name: '', headline: '', summary: '' };
        const { rerender } = render(<Introduction data={emptyData} />);

        const heading = screen.getByRole('heading', { level: 1 });
        expect(heading).toBeInTheDocument();
        expect(heading).toHaveTextContent('');

        const section = document.querySelector('section#introduction');
        expect(section).toBeInTheDocument();

        // Re-render with actual data to confirm it updates correctly
        rerender(<Introduction data={mockIntroductionData} />);
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Vince Ocampo');
        expect(screen.getByText(mockIntroductionData.summary)).toBeInTheDocument();
    });

    // Test Case 7: Calls to action, so visitors don't have to scroll to the bottom
    it('links to the PDF CV as a download and to the contact section', () => {
        render(<Introduction data={mockIntroductionData} />);

        const downloadLink = screen.getByRole('link', { name: 'Download CV' });
        expect(downloadLink).toHaveAttribute('href', CV_FILES.pdf);
        expect(downloadLink).toHaveAttribute('download');

        expect(screen.getByRole('link', { name: 'Get in touch' })).toHaveAttribute('href', '#contact');
    });

    // Test Case 8: Downloads are tracked, and the buttons aren't printed
    it('tracks CV downloads and hides the calls to action when printing', () => {
        render(<Introduction data={mockIntroductionData} />);

        const downloadLink = screen.getByRole('link', { name: 'Download CV' });
        fireEvent.click(downloadLink);
        expect(trackCvDownload).toHaveBeenCalledWith('pdf', 'introduction');

        fireEvent.click(screen.getByRole('link', { name: 'Get in touch' }));
        expect(trackCvDownload).toHaveBeenCalledTimes(1);

        expect(downloadLink.parentElement).toHaveClass('print:hidden');
    });
});
