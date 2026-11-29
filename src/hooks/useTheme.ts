import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

// The inline script in index.html reads the same key to set the theme before the first paint
export const THEME_STORAGE_KEY = 'theme';
const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

// Storage can throw (blocked cookies, some private modes), so treat that as no saved choice
const readSavedTheme = (): Theme | null => {
    try {
        const value = window.localStorage.getItem(THEME_STORAGE_KEY);
        return value === 'light' || value === 'dark' ? value : null;
    } catch {
        return null;
    }
};

const readSystemTheme = (): Theme => (window.matchMedia?.(DARK_SCHEME_QUERY).matches ? 'dark' : 'light');

// Follows the system setting until the visitor picks a theme, then remembers their choice
export function useTheme() {
    const [savedTheme, setSavedTheme] = useState(readSavedTheme);
    const [systemTheme, setSystemTheme] = useState(readSystemTheme);
    const theme = savedTheme ?? systemTheme;

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    useEffect(() => {
        const query = window.matchMedia?.(DARK_SCHEME_QUERY);
        if (!query) {
            return;
        }
        const handleChange = (event: MediaQueryListEvent) => setSystemTheme(event.matches ? 'dark' : 'light');
        query.addEventListener('change', handleChange);
        return () => query.removeEventListener('change', handleChange);
    }, []);

    const toggleTheme = useCallback(() => {
        const next: Theme = theme === 'dark' ? 'light' : 'dark';
        setSavedTheme(next);
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
            // Storage is blocked: the choice still applies until the page is reloaded
        }
    }, [theme]);

    return { theme, toggleTheme };
}
