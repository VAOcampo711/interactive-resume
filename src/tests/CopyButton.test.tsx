import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import CopyButton from '../components/CopyButton';

const mockClipboard = (writeText: (value: string) => Promise<void>) =>
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

// Clicks the button and lets the clipboard promise settle
const clickCopy = async () => {
    await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Copy email address' }));
    });
};

describe('CopyButton Component', () => {
    afterEach(() => {
        vi.useRealTimers();
        Reflect.deleteProperty(navigator, 'clipboard');
    });

    it('copies the value and confirms it, then resets after two seconds', async () => {
        vi.useFakeTimers();
        const writeText = vi.fn().mockResolvedValue(undefined);
        mockClipboard(writeText);
        render(<CopyButton value="jane@example.com" label="email address" />);

        expect(screen.getByRole('status')).toHaveTextContent('');

        await clickCopy();
        expect(writeText).toHaveBeenCalledWith('jane@example.com');
        expect(screen.getByRole('status')).toHaveTextContent('Copied');

        act(() => {
            vi.advanceTimersByTime(1999);
        });
        expect(screen.getByRole('status')).toHaveTextContent('Copied');

        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(screen.getByRole('status')).toHaveTextContent('');
    });

    it('restarts the two-second confirmation timer when clicked again while copied', async () => {
        vi.useFakeTimers();
        mockClipboard(vi.fn().mockResolvedValue(undefined));
        render(<CopyButton value="jane@example.com" label="email address" />);

        await clickCopy();
        act(() => {
            vi.advanceTimersByTime(1500);
        });

        await clickCopy();
        act(() => {
            vi.advanceTimersByTime(1999);
        });
        expect(screen.getByRole('status')).toHaveTextContent('Copied');

        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(screen.getByRole('status')).toHaveTextContent('');
    });

    it('reports a failure when the clipboard rejects the write', async () => {
        mockClipboard(vi.fn().mockRejectedValue(new Error('Permission denied')));
        render(<CopyButton value="jane@example.com" label="email address" />);

        await clickCopy();
        expect(screen.getByRole('status')).toHaveTextContent('Copy failed');
    });

    it('reports a failure when the clipboard API is unavailable', async () => {
        render(<CopyButton value="jane@example.com" label="email address" />);

        await clickCopy();
        expect(screen.getByRole('status')).toHaveTextContent('Copy failed');
    });

    it('clears its reset timer when unmounted', async () => {
        vi.useFakeTimers();
        mockClipboard(vi.fn().mockResolvedValue(undefined));
        const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout');
        const { unmount } = render(<CopyButton value="jane@example.com" label="email address" />);

        await clickCopy();
        unmount();
        expect(clearTimeoutSpy).toHaveBeenCalled();
    });

    it('is hidden when printing', () => {
        render(<CopyButton value="jane@example.com" label="email address" />);

        expect(screen.getByRole('button').parentElement).toHaveClass('print:hidden');
    });
});
