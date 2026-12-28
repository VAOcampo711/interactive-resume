import { Analytics } from "@vercel/analytics/react";
import resume from "./data/resume.json";
import type { Resume } from "./types/resume";
import { fillExperience } from "./lib/experience";
import { countSkillMentions } from "./lib/skillMatch";
import { useSelectedSkill } from "./hooks/useSelectedSkill";

import Navbar from "./components/Navbar";
import ThemeToggle from "./components/ThemeToggle";
import Introduction from "./components/Introduction";
import WorkExperience from "./components/WorkExperience";
import Education from "./components/Education";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import SkillHighlightBar from "./components/SkillHighlightBar";

const data: Resume = resume;

// How often each skill is mentioned in work bullets and projects. Only mentioned skills can be selected.
const skillMentions = new Map(
    data.skills
        .flatMap((group) => group.skills)
        .map((skill) => [skill, countSkillMentions(skill, data.workExperience, data.projects)] as const)
);
const selectableSkills = new Set([...skillMentions].filter(([, count]) => count > 0).map(([skill]) => skill));
const selectableSkillList = [...selectableSkills];

function App() {
    const [selectedSkill, setSelectedSkill] = useSelectedSkill(selectableSkillList);
    // Worked out on the visitor's date rather than at build time, so it stays right between deploys
    const introduction = {
        ...data.introduction,
        summary: fillExperience(data.introduction.summary, data.workExperience, new Date()),
    };

    return (
        <div className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white focus:font-medium focus:shadow-lg print:hidden"
            >
                Skip to content
            </a>
            <Navbar name={data.introduction.name} actions={<ThemeToggle />} />
            <main id="main" tabIndex={-1} className="w-full focus:outline-none">
                <Introduction data={introduction} />
                <WorkExperience data={data.workExperience} highlight={selectedSkill} />
                <Education data={data.education} />
                <Skills
                    data={data.skills}
                    selectedSkill={selectedSkill}
                    onSelectSkill={setSelectedSkill}
                    selectableSkills={selectableSkills}
                />
                <Projects data={data.projects} highlight={selectedSkill} />
                <Contact data={data.contact} />
            </main>
            {/* Room to scroll the end of the page above the highlight bar. Matches the Contact background. */}
            {selectedSkill !== null && <div className="h-20 bg-white dark:bg-gray-900 print:hidden" />}
            <SkillHighlightBar
                skill={selectedSkill}
                matchCount={selectedSkill === null ? 0 : (skillMentions.get(selectedSkill) ?? 0)}
                onClear={() => setSelectedSkill(null)}
            />
            {/* Page views on Vercel, once Web Analytics is enabled for the project. Off in dev and tests. */}
            {import.meta.env.PROD && <Analytics />}
        </div>
    );
}

export default App;
