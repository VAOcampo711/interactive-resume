import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import ThemeToggle from '../components/ThemeToggle';
import { THEME_STORAGE_KEY } from '../hooks/useTheme';

type ChangeListener = (event: { matches: boolean }) => void;

// Fakes the system colour scheme, returning a function that changes it later
const mockSystemTheme = (prefersDark: boolean) => {
    const listeners = new Set<ChangeListener>();
    const query = {
        matches: prefersDark,
        addEventListener: vi.fn((_type: string, listener: ChangeListener) => listeners.add(listener)),
        removeEventListener: vi.fn((_type: string, listener: ChangeListener) => listeners.delete(listener)),
    };
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: vi.fn().mockReturnValue(query) });
    return {
        query,
        setSystemDark: (matches: boolean) => act(() => listeners.forEach((listener) => listener({ matches }))),
    };
};

const getToggle = () => screen.getByRole('button', { name: 'Dark mode' });
const isDarkOnPage = () => document.documentElement.classList.contains('dark');

describe('ThemeToggle Component', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        Reflect.deleteProperty(window, 'matchMedia');
        window.localStorage.clear();
        document.documentElement.classList.remove('dark');
    });

    it('follows the system setting when nothing is saved', () => {
        mockSystemTheme(true);
        render(<ThemeToggle />);

        expect(getToggle()).toHaveAttribute('aria-pressed', 'true');
        expect(getToggle()).toHaveAttribute('title', 'Switch to light mode');
        expect(isDarkOnPage()).toBe(true);
    });

    it('defaults to light when the browser cannot report a colour scheme', () => {
        render(<ThemeToggle />);

        expect(getToggle()).toHaveAttribute('aria-pressed', 'false');
        expect(getToggle()).toHaveAttribute('title', 'Switch to dark mode');
        expect(isDarkOnPage()).toBe(false);
    });

    it('keeps following the system setting until a theme is picked', () => {
        const { setSystemDark } = mockSystemTheme(false);
        render(<ThemeToggle />);

        setSystemDark(true);
        expect(isDarkOnPage()).toBe(true);

        fireEvent.click(getToggle());
        expect(isDarkOnPage()).toBe(false);

        // The visitor's choice now wins over system changes
        setSystemDark(false);
        setSystemDark(true);
        expect(isDarkOnPage()).toBe(false);
    });

    it('toggles the theme and saves the choice', () => {
        mockSystemTheme(false);
        render(<ThemeToggle />);

        fireEvent.click(getToggle());
        expect(getToggle()).toHaveAttribute('aria-pressed', 'true');
        expect(isDarkOnPage()).toBe(true);
        expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

        fireEvent.click(getToggle());
        expect(getToggle()).toHaveAttribute('aria-pressed', 'false');
        expect(isDarkOnPage()).toBe(false);
        expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    });

    it('uses a saved choice over the system setting, ignoring unknown saved values', () => {
        mockSystemTheme(true);
        window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
        const { unmount } = render(<ThemeToggle />);
        expect(isDarkOnPage()).toBe(false);
        unmount();

        window.localStorage.setItem(THEME_STORAGE_KEY, 'sepia');
        render(<ThemeToggle />);
        expect(isDarkOnPage()).toBe(true);
    });

    it('still toggles when storage is blocked', () => {
        mockSystemTheme(false);
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new DOMException('Blocked', 'SecurityError');
        });
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('Blocked', 'SecurityError');
        });
        render(<ThemeToggle />);

        fireEvent.click(getToggle());
        expect(isDarkOnPage()).toBe(true);
    });

    it('stops listening for system changes when unmounted', () => {
        const { query } = mockSystemTheme(false);
        const { unmount } = render(<ThemeToggle />);

        unmount();
        expect(query.removeEventListener).toHaveBeenCalledWith('change', query.addEventListener.mock.calls[0][1]);
    });
});
