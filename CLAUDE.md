# CLAUDE.md

React + TypeScript + Tailwind resume site built with Vite. See [README.md](README.md) for structure, scripts and the `resume.json` editing rules.

## Commands

- `npm run test` is watch mode and never exits. Use `npm run test:run` or `npm run test:coverage`.
- Before calling a change done, run what CI runs: `npm run lint`, `npm run test:coverage`, `npm run build`.

## Gotchas

- Coverage thresholds in `vite.config.ts` (95% statements/lines, 90% branches, 85% functions) fail the run. New components need tests in `src/tests/`.
- Component tests use their own fixtures. `src/tests/resumeData.test.ts` validates the real `src/data/resume.json`, and `src/tests/App.test.tsx` renders it, so keep App test assertions tolerant of content edits (`getAllByText`, not `getByText`).
- The title, description, Open Graph tags and JSON-LD are generated from `resume.json` by the `resume-head` plugin in `vite.config.ts`, which fills `<!-- resume-head -->` in `index.html`. Don't hand-write them in `index.html`. The link-preview image `public/og-image.png` is still manual: update it when the name or headline changes (it shows the name, role and key skills).
- Renaming the CV files in `public/assets/cv/` means updating `src/data/cvFiles.ts`.
- Dark mode is the `.dark` class on `<html>`, not the media query. The inline script in `index.html` sets it before first paint and shares the `theme` localStorage key with `src/hooks/useTheme.ts`. The `dark:` variant is screen-only (`@custom-variant` in `src/index.css`), so printouts are always light.
- `ThemeToggle` is passed into `Navbar` through its `actions` prop rather than rendered inside it. Navbar tests mock `matchMedia` without `addEventListener`, so a hook that listens to media queries inside Navbar breaks them.
- The skill highlighter only makes a skill clickable when it appears as a whole word in a work bullet, a project description or a project's `tech` (`src/lib/skillMatch.ts`). Matched elements carry `data-skill-match`, which `SkillHighlightBar` uses for its Next button.
- `tsc` is TypeScript 7, installed under the alias `@typescript/native`. The `typescript` entry is an alias for TypeScript 6 (`@typescript/typescript6`) that only exists because typescript-eslint's peer range stops below 6.1. Don't `npm i -D typescript@latest`; once typescript-eslint supports TypeScript 7, replace both aliases with a plain `typescript` dependency.
- Role and company durations are calculated from each job's `period` (`src/lib/duration.ts`), which must read as `Mon YYYY – Mon YYYY` or `Mon YYYY – Present`. A period in any other format just shows no duration, so `resumeData.test.ts` fails on one.
- `{experience}` in `introduction.summary` is filled in on page load ("nearly four years'") by `src/lib/experience.ts`, from the same total Work Experience shows for the most recent company. The CV files spell the phrase out, so keep the placeholder when copying a new CV summary into `resume.json`.
- The mobile menu closes on the backdrop's click, not on a document `mousedown`. Closing on mousedown removes the backdrop mid-tap and the click lands on the page underneath.

## Workflow

- Commit directly to `develop`. No feature branches.
