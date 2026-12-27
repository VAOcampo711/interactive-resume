import { useEffect, useRef } from 'react';
import { ArrowDown, X } from 'lucide-react';
import { scrollBehavior } from '../lib/motion';

// Work bullets and project cards that mention the selected skill carry this attribute
const MATCH_SELECTOR = '[data-skill-match]';

// The bar inverts the page palette, so override the global focus ring to keep contrast high
const focusRingClassName = 'focus-visible:outline-white dark:focus-visible:outline-blue-600';

type SkillHighlightBarProps = {
    skill: string | null;
    matchCount: number;
    onClear: () => void;
};

// Floating bar shown while a skill is highlighted, with buttons to step through the matches and to clear.
// The status element stays mounted when nothing is selected so screen readers announce each change.
export default function SkillHighlightBar({ skill, matchCount, onClear }: Readonly<SkillHighlightBarProps>) {
    // Which match "Next" goes to, restarting from the first whenever the skill changes or is cleared
    const nextIndexRef = useRef(0);

    useEffect(() => {
        nextIndexRef.current = 0;
    }, [skill]);

    const showNextMatch = () => {
        const matches = document.querySelectorAll<HTMLElement>(MATCH_SELECTOR);
        if (matches.length === 0) {
            return;
        }
        const target = matches[nextIndexRef.current % matches.length];
        nextIndexRef.current += 1;
        target.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
    };

    return (
        <div className="fixed bottom-4 inset-x-0 z-30 flex justify-center px-4 pointer-events-none print:hidden">
            <div
                className={
                    skill === null
                        ? undefined
                        : 'pointer-events-auto flex items-center gap-1 sm:gap-2 max-w-full rounded-full pl-4 pr-1.5 py-1.5 shadow-lg text-sm bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                }
            >
                <p // NOSONAR: role="status" is valid here, and <output> is meant for calculated results
                    role="status"
                    className={skill === null ? 'sr-only' : 'min-w-0 truncate'}
                >
                    {skill !== null && (
                        <>
                            Highlighting <strong>{skill}</strong> in {matchCount} {matchCount === 1 ? 'place' : 'places'}
                        </>
                    )}
                </p>
                {skill !== null && (
                    <>
                        <button
                            type="button"
                            onClick={showNextMatch}
                            className={`shrink-0 flex items-center gap-1 rounded-full px-3 py-1.5 font-medium hover:bg-white/15 dark:hover:bg-gray-900/10 transition-colors ${focusRingClassName}`}
                        >
                            <ArrowDown size={16} aria-hidden="true" />
                            Next
                        </button>
                        <button
                            type="button"
                            onClick={onClear}
                            aria-label="Clear highlight"
                            title="Clear highlight"
                            className={`shrink-0 rounded-full p-1.5 hover:bg-white/15 dark:hover:bg-gray-900/10 transition-colors ${focusRingClassName}`}
                        >
                            <X size={16} aria-hidden="true" />
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}
