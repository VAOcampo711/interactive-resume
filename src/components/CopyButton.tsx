import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

type CopyState = 'idle' | 'copied' | 'failed';

const RESET_AFTER_MS = 2000;

const statusText: Record<CopyState, string> = {
    idle: '',
    copied: 'Copied',
    failed: 'Copy failed',
};

// Copies a value to the clipboard. `label` names what's copied, as in "Copy email address".
export default function CopyButton({ value, label }: Readonly<{ value: string; label: string }>) {
    const [state, setState] = useState<CopyState>('idle');
    const timerRef = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearTimeout(timerRef.current), []);

    const copy = async () => {
        try {
            // navigator.clipboard is missing outside secure contexts, which throws here too
            await navigator.clipboard.writeText(value);
            setState('copied');
        } catch {
            setState('failed');
        }
        window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => setState('idle'), RESET_AFTER_MS);
    };

    return (
        <div className="flex shrink-0 items-center gap-1 print:hidden">
            <span // NOSONAR: role="status" is valid here, and <output> is meant for calculated results
                role="status"
                className="text-xs font-medium text-gray-600 dark:text-gray-300"
            >
                {statusText[state]}
            </span>
            <button
                type="button"
                onClick={copy}
                aria-label={`Copy ${label}`}
                title={`Copy ${label}`}
                className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
                {state === 'copied' ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
            </button>
        </div>
    );
}
