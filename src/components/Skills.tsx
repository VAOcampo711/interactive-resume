import type { SkillCategory } from "../types/resume";

type SkillsProps = {
    data: SkillCategory[];
    selectedSkill?: string | null;
    onSelectSkill?: (skill: string | null) => void;
    // Skills mentioned somewhere on the page. Only these can be selected; the rest stay plain badges.
    selectableSkills?: ReadonlySet<string>;
};

const badgeClassName = "px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium";
const idleClassName = "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200";
const selectableClassName = "hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors";
// A selection only matters on screen, so a printout shows the chip like the others
const selectedClassName = "bg-blue-600 text-white dark:bg-blue-500 print:bg-blue-100 print:text-blue-700";

export default function Skills({ data, selectedSkill = null, onSelectSkill, selectableSkills }: Readonly<SkillsProps>) {
    const canSelect = (skill: string) => selectableSkills?.has(skill) === true;
    const hasSelectableSkills = onSelectSkill !== undefined && data.some((group) => group.skills.some(canSelect));

    return (
        <section id="skills" className="py-8 sm:py-12 bg-white dark:bg-gray-900">
            <div className="w-full max-w-5xl mx-auto px-4 sm:px-6">
                <div className="text-center mb-6 sm:mb-8">
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                        Core Technical Skills
                    </h2>
                    {hasSelectableSkills && (
                        <p className="mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-400 print:hidden">
                            Select a skill to highlight where it's used.
                        </p>
                    )}
                </div>
                <div className="space-y-6 sm:space-y-8">
                    {data.map((skillGroup) => (
                        <div key={skillGroup.category} className="text-center">
                            <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-gray-800 dark:text-gray-200">
                                {skillGroup.category}
                            </h3>
                            <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
                                {skillGroup.skills.map((skill) => {
                                    if (!onSelectSkill || !canSelect(skill)) {
                                        return (
                                            <span key={skill} className={`${badgeClassName} ${idleClassName}`}>
                                                {skill}
                                            </span>
                                        );
                                    }
                                    const isSelected = skill === selectedSkill;
                                    return (
                                        <button
                                            key={skill}
                                            type="button"
                                            aria-pressed={isSelected}
                                            onClick={() => onSelectSkill(isSelected ? null : skill)}
                                            className={`${badgeClassName} ${
                                                isSelected ? selectedClassName : `${idleClassName} ${selectableClassName}`
                                            }`}
                                        >
                                            {skill}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
