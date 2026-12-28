# Interactive Resume

My resume as a website, built with React, TypeScript and Tailwind CSS. It's a personal project, and the content is my own CV.

**[View it live](https://interactive-resume-jade.vercel.app/)**

## Features

- **Skill Highlighter** - Select a skill to highlight the work experience and projects that mention it, then step through the matches. The URL (`?skill=React`) shares that view
- **Always Up to Date** - The length of each role, the total at each company and the years of experience in the intro are worked out from the dates when the page loads
- **Responsive Design** - Mobile-first layout that scales across mobile, tablet and desktop
- **Dark Mode** - Follows the system's light/dark setting, with a toggle that remembers the choice
- **Smooth Navigation** - Sticky navbar with smooth scrolling that highlights the current section, and a hamburger menu on mobile
- **Downloadable CV** - PDF and Word versions, from the intro section and the Contact section
- **Copyable Contact Details** - Email and mobile shown in full, with copy buttons
- **Print-Friendly** - Printing or saving as PDF gives a clean, light CV without the navigation and buttons
- **Data-Driven** - All content lives in a single JSON file, type-checked at build time. The page title, link previews and search-engine data are generated from it
- **Accessible** - Semantic sections and headings, a skip link, visible focus outlines and labelled controls

## Tech Stack

- **Frontend**: React, TypeScript (`tsc` is TypeScript 7, see [CLAUDE.md](CLAUDE.md) for why TypeScript 6 is also installed)
- **Styling**: Tailwind CSS
- **Analytics**: Vercel Web Analytics
- **Icons**: Lucide
- **Build Tool**: Vite
- **Testing**: Vitest, React Testing Library
- **Linting**: ESLint
- **CI**: GitHub Actions, Dependabot
- **Deployment**: Vercel

## Project Structure

```
.github/
├── workflows/cicd.yml  # CI: lint, tests + coverage, audit, build
└── dependabot.yml      # Weekly dependency update PRs
public/
├── assets/cv/          # Downloadable CV files (PDF and Word)
└── og-image.png        # Link-preview image (1200×630)
src/
├── components/          # React components
│   ├── Contact.tsx     # Contact information section
│   ├── CopyButton.tsx  # Copy-to-clipboard button for contact details
│   ├── DownloadButtons.tsx # CV download links
│   ├── Education.tsx   # Education section
│   ├── HighlightedText.tsx # Marks mentions of the selected skill
│   ├── Introduction.tsx # Hero/intro section
│   ├── Navbar.tsx      # Navigation bar
│   ├── Projects.tsx    # Projects showcase
│   ├── SkillHighlightBar.tsx # Floating bar while a skill is highlighted
│   ├── Skills.tsx      # Technical skills
│   ├── ThemeToggle.tsx # Light/dark mode toggle
│   └── WorkExperience.tsx # Work history
├── data/
│   ├── cvFiles.ts      # Paths of the downloadable CVs
│   └── resume.json     # Resume data
├── hooks/
│   ├── useSelectedSkill.ts # Highlighted skill, kept in the URL
│   └── useTheme.ts     # Saved or system theme
├── lib/
│   ├── analytics.ts    # CV download events
│   ├── duration.ts     # Role and company durations from work periods
│   ├── experience.ts   # Years of experience in the summary
│   ├── highlightStyles.ts # Shared classes for highlighted and faded content
│   ├── jobs.ts         # Groups roles by company
│   ├── motion.ts       # Reduced-motion check for scrolling
│   ├── seo.ts          # Head tags and structured data from resume.json
│   └── skillMatch.ts   # Whole-word skill matching
├── tests/              # Component and lib tests + resume.json content checks
├── types/
│   └── resume.ts       # TypeScript type definitions
├── App.tsx            # Main app component
├── index.css          # Tailwind import, dark mode variant, base and print styles
├── main.tsx           # App entry point
└── setupTests.ts      # Test setup (jest-dom matchers)
```

## Development

Needs Node.js 22.13+, 24 or 26 (26 is pinned in `.nvmrc`). Run `npm install`, then:

| Command                 | Description                                                      |
|-------------------------|------------------------------------------------------------------|
| `npm run dev`           | Start the dev server at `http://localhost:5173`                  |
| `npm run build`         | Type-check (including `resume.json`) and build                   |
| `npm run preview`       | Serve the production build locally                               |
| `npm run lint`          | Run ESLint                                                       |
| `npm run test`          | Run tests in watch mode                                          |
| `npm run test:run`      | Run tests once                                                   |
| `npm run test:coverage` | Run tests once with a coverage report (`coverage/index.html`)    |

Coverage thresholds are set in `vite.config.ts`, and the run fails if coverage drops below them.

## Content Notes

How the content in `src/data/resume.json` works, for when I update it. The fields are defined in `src/types/resume.ts`.

- **Multiple roles at one company**: `company` is `""` on the roles that follow. They are grouped under the company of the role above, so the first entry must have a company.
- **Work periods** are written as `"Sep 2025 – Present"` or `"Nov 2023 – Aug 2025"`. The length of each role ("1 yr 4 mos", counting the first and last month) and the total at each company are worked out from them, and "Present" counts up to the current month.
- **Years of experience**: `{experience}` in the summary becomes "nearly four years'", "four years'", "just over four years'" or "over four years'", from the total at the most recent company. The CV files spell it out, so they need updating by hand.
- **Education** entries are grouped by `institution` automatically.
- **Optional fields**: `github` on projects and contact, and `tech`, `demo` and `image` on projects. `image` is a path to a file in `public/`.
- **Skill highlighter**: a skill can be selected when it's mentioned, as a whole word, in a work bullet, a project description or a project's `tech` list. Other skills show as plain badges.
- **`site.description`** plus the name has to fit in 160 characters, which is roughly where search engines cut descriptions off.
- **CV files** are in `public/assets/cv/`, and `src/data/cvFiles.ts` holds their paths.
- **Page title and link previews**: the title, description, canonical link, Open Graph tags and schema.org `Person` data are generated from `resume.json` at build time, by the `resume-head` plugin in `vite.config.ts`. The preview image, `public/og-image.png`, is drawn by hand, so it needs updating when the name, headline or key skills change.

Mistakes are caught automatically: `npm run build` fails if a field is misspelled, missing or the wrong type, and `src/tests/resumeData.test.ts` fails on blank values, invalid links or email, duplicate entries, work periods it can't read, unfilled placeholders and missing files.

## CI and Deployment

Every push to `master` or `develop`, and every pull request into `develop` (such as Dependabot's), runs [cicd.yml](.github/workflows/cicd.yml). Pull requests from `develop` to `master` show the result of the push run for the same commit:

1. Lint (`npm run lint`)
2. Tests with coverage thresholds (`npm run test:coverage`)
3. Production dependency audit (`npm audit --omit=dev --audit-level=high`)
4. Type-check and build (`npm run build`)

Vercel deploys every push to `master`. Dependabot opens dependency update PRs against `develop`: npm weekly, with minor and patch updates grouped into one PR, and GitHub Actions monthly.

`<Analytics />` in `App.tsx` records page views in production. CV downloads are also sent as a `CV download` custom event, but Vercel only records custom events on Pro and Enterprise plans.

## Author

**Vince Ocampo**
- Email: vinceocampo711@icloud.com
- LinkedIn: [linkedin.com/in/vince-ocampo-1050a41a5](https://www.linkedin.com/in/vince-ocampo-1050a41a5)
- GitHub: [github.com/VAOcampo711](https://github.com/VAOcampo711)
