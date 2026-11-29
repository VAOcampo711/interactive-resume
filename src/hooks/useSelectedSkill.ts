import { useEffect, useState } from 'react';

// ?skill=React in the URL opens the page with that skill highlighted, so a filtered view can be shared
export const SKILL_PARAM = 'skill';

const findSkill = (value: string | null, skills: readonly string[]) => {
    if (value === null) {
        return null;
    }
    const wanted = value.toLowerCase();
    return skills.find((skill) => skill.toLowerCase() === wanted) ?? null;
};

const readSkillFromUrl = (skills: readonly string[]) =>
    findSkill(new URLSearchParams(window.location.search).get(SKILL_PARAM), skills);

// The selected skill, kept in sync with the URL. Only skills in `skills` can be selected;
// anything else in the URL is ignored and removed.
export function useSelectedSkill(skills: readonly string[]) {
    const [selectedSkill, setSelectedSkill] = useState<string | null>(() => readSkillFromUrl(skills));

    useEffect(() => {
        // Anchor links (#contact, #main) add history entries, so Back/Forward can change ?skill=
        const handlePopState = () => setSelectedSkill(readSkillFromUrl(skills));
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [skills]);

    useEffect(() => {
        const url = new URL(window.location.href);
        if (selectedSkill === null) {
            url.searchParams.delete(SKILL_PARAM);
        } else {
            url.searchParams.set(SKILL_PARAM, selectedSkill);
        }
        // Replace rather than push, so the back button doesn't step through every skill clicked
        if (url.href !== window.location.href) {
            window.history.replaceState(window.history.state, '', url);
        }
    }, [selectedSkill]);

    return [selectedSkill, setSelectedSkill] as const;
}
