import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import SkillHighlightBar from '../components/SkillHighlightBar';

const scrollIntoView = vi.fn();

// Elements the bar can scroll to, standing in for highlighted bullets and project cards
const renderMatches = (count: number) => {
    const matches = Array.from({ length: count }, (_, index) => {
        const element = document.createElement('li');
        element.dataset.skillMatch = 'true';
        element.textContent = `Match ${index + 1}`;
        document.body.appendChild(element);
        return element;
    });
    return matches;
};

const scrolledTo = () => scrollIntoView.mock.contexts.map((element) => (element as HTMLElement).textContent);

describe('SkillHighlightBar Component', () => {
    beforeEach(() => {
        Element.prototype.scrollIntoView = scrollIntoView;
    });

    afterEach(() => {
        scrollIntoView.mockClear();
        document.querySelectorAll('[data-skill-match]').forEach((element) => element.remove());
        Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
        Reflect.deleteProperty(window, 'matchMedia');
    });

    it('keeps an empty status region and no buttons when no skill is selected', () => {
        render(<SkillHighlightBar skill={null} matchCount={0} onClear={vi.fn()} />);

        expect(screen.getByRole('status')).toHaveTextContent('');
        expect(screen.getByRole('status')).toHaveClass('sr-only');
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('announces the selected skill and how many places mention it', () => {
        const { rerender } = render(<SkillHighlightBar skill="MongoDB" matchCount={4} onClear={vi.fn()} />);
        expect(screen.getByRole('status')).toHaveTextContent('Highlighting MongoDB in 4 places');

        rerender(<SkillHighlightBar skill="Jenkins" matchCount={1} onClear={vi.fn()} />);
        expect(screen.getByRole('status')).toHaveTextContent('Highlighting Jenkins in 1 place');
    });

    it('clears the highlight', () => {
        const onClear = vi.fn();
        render(<SkillHighlightBar skill="MongoDB" matchCount={2} onClear={onClear} />);

        fireEvent.click(screen.getByRole('button', { name: 'Clear highlight' }));
        expect(onClear).toHaveBeenCalledTimes(1);
    });

    it('steps through the matches in page order, wrapping back to the first', () => {
        renderMatches(2);
        render(<SkillHighlightBar skill="MongoDB" matchCount={2} onClear={vi.fn()} />);

        const next = screen.getByRole('button', { name: 'Next' });
        fireEvent.click(next);
        fireEvent.click(next);
        fireEvent.click(next);

        expect(scrolledTo()).toEqual(['Match 1', 'Match 2', 'Match 1']);
        expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });
    });

    it('starts again from the first match when the skill changes or is cleared and re-selected', () => {
        renderMatches(3);
        const { rerender } = render(<SkillHighlightBar skill="MongoDB" matchCount={3} onClear={vi.fn()} />);

        fireEvent.click(screen.getByRole('button', { name: 'Next' }));
        fireEvent.click(screen.getByRole('button', { name: 'Next' }));

        rerender(<SkillHighlightBar skill="Jenkins" matchCount={3} onClear={vi.fn()} />);
        fireEvent.click(screen.getByRole('button', { name: 'Next' }));

        rerender(<SkillHighlightBar skill={null} matchCount={0} onClear={vi.fn()} />);
        rerender(<SkillHighlightBar skill="Jenkins" matchCount={3} onClear={vi.fn()} />);
        fireEvent.click(screen.getByRole('button', { name: 'Next' }));

        expect(scrolledTo()).toEqual(['Match 1', 'Match 2', 'Match 1', 'Match 1']);
    });

    it('overrides the focus ring colour on its inverted pill buttons', () => {
        render(<SkillHighlightBar skill="MongoDB" matchCount={1} onClear={vi.fn()} />);

        screen.getAllByRole('button').forEach((button) => {
            expect(button).toHaveClass('focus-visible:outline-white', 'dark:focus-visible:outline-blue-600');
        });
    });

    it('jumps without animation when reduced motion is preferred', () => {
        Object.defineProperty(window, 'matchMedia', {
            configurable: true,
            value: vi.fn().mockReturnValue({ matches: true }),
        });
        renderMatches(1);
        render(<SkillHighlightBar skill="MongoDB" matchCount={1} onClear={vi.fn()} />);

        fireEvent.click(screen.getByRole('button', { name: 'Next' }));
        expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'center' });
    });

    it('does nothing on Next when no matches are on the page', () => {
        render(<SkillHighlightBar skill="MongoDB" matchCount={0} onClear={vi.fn()} />);

        fireEvent.click(screen.getByRole('button', { name: 'Next' }));
        expect(scrollIntoView).not.toHaveBeenCalled();
    });

    it('is hidden when printing', () => {
        const { container } = render(<SkillHighlightBar skill="MongoDB" matchCount={1} onClear={vi.fn()} />);

        expect(container.firstChild).toHaveClass('print:hidden');
    });
});
