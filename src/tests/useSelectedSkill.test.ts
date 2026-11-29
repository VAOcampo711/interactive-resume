import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { useSelectedSkill } from '../hooks/useSelectedSkill';

const skills = ['React', 'Node.js', 'MongoDB'];

const setUrl = (url: string) => window.history.replaceState(null, '', url);
const currentUrl = () => `${window.location.pathname}${window.location.search}${window.location.hash}`;

describe('useSelectedSkill', () => {
    afterEach(() => {
        setUrl('/');
        vi.restoreAllMocks();
    });

    it('starts with nothing selected when the URL has no skill', () => {
        const { result } = renderHook(() => useSelectedSkill(skills));

        expect(result.current[0]).toBeNull();
        expect(currentUrl()).toBe('/');
    });

    it('selects the skill named in the URL, matching case-insensitively', () => {
        setUrl('/?skill=mongodb');
        const { result } = renderHook(() => useSelectedSkill(skills));

        expect(result.current[0]).toBe('MongoDB');
        expect(currentUrl()).toBe('/?skill=MongoDB');
    });

    it('ignores and removes an unknown skill in the URL, keeping other parameters', () => {
        setUrl('/?ref=linkedin&skill=Cobol#work');
        const { result } = renderHook(() => useSelectedSkill(skills));

        expect(result.current[0]).toBeNull();
        expect(currentUrl()).toBe('/?ref=linkedin#work');
    });

    it('writes the selection to the URL and removes it when cleared', () => {
        setUrl('/#skills');
        const { result } = renderHook(() => useSelectedSkill(skills));

        act(() => result.current[1]('Node.js'));
        expect(result.current[0]).toBe('Node.js');
        expect(new URLSearchParams(window.location.search).get('skill')).toBe('Node.js');
        expect(window.location.hash).toBe('#skills');

        act(() => result.current[1](null));
        expect(result.current[0]).toBeNull();
        expect(currentUrl()).toBe('/#skills');
    });

    it('replaces the history entry instead of adding one, and skips no-op updates', () => {
        const pushState = vi.spyOn(window.history, 'pushState');
        const replaceState = vi.spyOn(window.history, 'replaceState');
        const { result } = renderHook(() => useSelectedSkill(skills));

        // Nothing selected and nothing in the URL: no write needed
        expect(replaceState).not.toHaveBeenCalled();

        act(() => result.current[1]('React'));
        expect(replaceState).toHaveBeenCalledTimes(1);
        expect(pushState).not.toHaveBeenCalled();
    });

    it('syncs the selected skill when browser history navigates via popstate', () => {
        const removeEventListener = vi.spyOn(window, 'removeEventListener');
        const { result, unmount } = renderHook(() => useSelectedSkill(skills));

        act(() => {
            setUrl('/?skill=react');
            window.dispatchEvent(new PopStateEvent('popstate'));
        });
        expect(result.current[0]).toBe('React');

        act(() => {
            setUrl('/#contact');
            window.dispatchEvent(new PopStateEvent('popstate'));
        });
        expect(result.current[0]).toBeNull();

        unmount();
        expect(removeEventListener).toHaveBeenCalledWith('popstate', expect.any(Function));
    });
});
