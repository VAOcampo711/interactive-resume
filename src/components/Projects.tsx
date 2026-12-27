import type { Project } from "../types/resume";
import { mentionsSkill, projectUsesSkill } from "../lib/skillMatch";
import { DIMMED_CLASS, MARK_TAG_CLASS } from "../lib/highlightStyles";
import HighlightedText from "./HighlightedText";

type ProjectsProps = {
    data: Project[];
    // Skill to highlight: projects that use it are outlined and marked, the rest fade
    highlight?: string | null;
};

const linkClassName =
    "print-url text-sm sm:text-base text-blue-600 dark:text-blue-400 inline-block hover:underline";

export default function Projects({ data, highlight = null }: Readonly<ProjectsProps>) {
    return (
        <section id="projects" className="py-8 sm:py-12 bg-gray-50 dark:bg-gray-800">
            <div className="w-full max-w-5xl mx-auto px-4 sm:px-6">
                <h2 className="text-2xl sm:text-3xl font-bold text-center mb-6 sm:mb-8 text-gray-900 dark:text-white">
                    Personal Projects
                </h2>
                {/* Single column on mobile, 2 columns on desktop */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    {data.map((p) => {
                        const matchedSkill = highlight !== null && projectUsesSkill(p, highlight) ? highlight : null;
                        const isMatch = matchedSkill !== null;
                        let highlightClassName = '';
                        if (isMatch) {
                            highlightClassName = 'ring-2 ring-blue-500';
                        } else if (highlight !== null) {
                            highlightClassName = DIMMED_CLASS;
                        }
                        return (
                            <div
                                key={p.title}
                                data-skill-match={isMatch || undefined}
                                className={`p-4 sm:p-6 rounded-2xl shadow bg-white dark:bg-gray-900 motion-safe:hover:scale-105 transition-transform print:break-inside-avoid ${highlightClassName}`}
                            >
                                {p.image && (
                                    <img
                                        src={p.image}
                                        alt={`Screenshot of ${p.title}`}
                                        loading="lazy"
                                        className="mb-4 w-full aspect-video object-cover object-top rounded-lg border border-gray-200 dark:border-gray-700"
                                    />
                                )}
                                <h3 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-gray-200">
                                    {p.title}
                                </h3>
                                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
                                    <HighlightedText text={p.description} skill={matchedSkill} />
                                </p>
                                {p.tech && p.tech.length > 0 && (
                                    <ul aria-label="Built with" className="mt-3 flex flex-wrap gap-2">
                                        {p.tech.map((tech) => (
                                            <li
                                                key={tech}
                                                className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    matchedSkill !== null && mentionsSkill(tech, matchedSkill)
                                                        ? MARK_TAG_CLASS
                                                        : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                                                }`}
                                            >
                                                {tech}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                {(p.demo || p.github) && (
                                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                                        {p.demo && (
                                            <a href={p.demo} target="_blank" rel="noopener noreferrer" className={linkClassName}>
                                                Live site
                                                <span className="sr-only">: {p.title}</span>{/* NOSONAR: no space wanted before the colon */}
                                            </a>
                                        )}
                                        {p.github && (
                                            <a href={p.github} target="_blank" rel="noopener noreferrer" className={linkClassName}>
                                                View on GitHub
                                                <span className="sr-only">: {p.title}</span>{/* NOSONAR: no space wanted before the colon */}
                                            </a>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
