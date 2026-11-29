import { splitBySkill } from '../lib/skillMatch';
import { MARK_CLASS } from '../lib/highlightStyles';

// Renders text with each mention of the skill wrapped in <mark>, or the plain text when skill is null
export default function HighlightedText({ text, skill }: { text: string; skill: string | null }) {
    if (skill === null) {
        return text;
    }
    return splitBySkill(text, skill).map((part, index) =>
        part.isMatch ? (
            <mark key={index} className={MARK_CLASS}>
                {part.text}
            </mark>
        ) : (
            part.text
        )
    );
}
