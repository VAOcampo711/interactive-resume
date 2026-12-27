# Interactive Resume

A modern, responsive resume website built with React, TypeScript, and Tailwind CSS. Features a clean, professional design with smooth navigation and mobile-friendly layout.

## Features

- **Skill Highlighter** - Select a skill to highlight the work experience and projects that mention it, then step through the matches. The URL (`?skill=React`) shares that view
- **Role Durations** - Each role shows how long it lasted, and companies with several roles show the total, worked out from the dates so they never go out of date
- **Responsive Design** - Mobile-first layout that scales across mobile, tablet, and desktop
- **Dark Mode** - Follows your system's light/dark setting, with a toggle that remembers your choice
- **Smooth Navigation** - Sticky navbar with smooth scrolling and highlighting of the section you're viewing
- **Mobile Menu** - Hamburger menu that closes when you pick a section or tap outside it
- **Downloadable CV** - PDF and Word versions, from the intro section and the Contact section
- **Copyable Contact Details** - Email and mobile shown in full, with copy buttons
- **Print-Friendly** - Printing or saving as PDF gives a clean, light CV without the navigation and buttons
- **Data-Driven** - All content lives in a single JSON file, type-checked at build time. The page title, link previews and search-engine data are generated from it
- **Fast Performance** - Built with Vite for fast development and builds
- **Accessible** - Semantic sections and headings, a skip link, visible focus outlines and labelled controls

## Live Demo

[View Live Resume](https://interactive-resume-jade.vercel.app/)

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
│   ├── highlightStyles.ts # Shared classes for highlighted and faded content
│   ├── motion.ts       # Reduced-motion check for scrolling
│   ├── seo.ts          # Head tags and structured data from resume.json
│   └── skillMatch.ts   # Whole-word skill matching
├── tests/              # Component tests + resume.json content checks
├── types/
│   └── resume.ts       # TypeScript type definitions
├── App.tsx            # Main app component
├── index.css          # Tailwind import, dark mode variant, base and print styles
├── main.tsx           # App entry point
└── setupTests.ts      # Test setup (jest-dom matchers)
```

## Getting Started

### Prerequisites

- Node.js 22.13+, 24 or 26 (26 is pinned in `.nvmrc`, so `nvm use` picks it up)
- npm

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/VAOcampo711/interactive-resume.git
   cd interactive-resume
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
    - Navigate to `http://localhost:5173`

## Scripts

| Command                 | Description                                         |
|-------------------------|-----------------------------------------------------|
| `npm run dev`           | Start the dev server                                |
| `npm run build`         | Type-check (including `resume.json`) and build      |
| `npm run preview`       | Serve the production build locally                  |
| `npm run lint`          | Run ESLint                                          |
| `npm run test`          | Run tests in watch mode                             |
| `npm run test:run`      | Run tests once                                      |
| `npm run test:coverage` | Run tests once with a coverage report               |

## Customization

### Update Resume Content

Edit the `src/data/resume.json` file to customize with your information:

```json
{
  "site": {
    "url": "https://your-site.vercel.app/",
    "description": "One-sentence description for search results and link previews"
  },
  "introduction": {
    "name": "Your Name",
    "headline": "Your Role",
    "summary": "A short paragraph about you"
  },
  "workExperience": [
    {
      "company": "Company Name",
      "role": "Your Role",
      "period": "Sep 2025 – Present",
      "details": ["Achievement 1", "Achievement 2"]
    }
  ],
  "education": [
    {
      "institution": "University Name",
      "degree": "Degree Title",
      "year": "Year"
    }
  ],
  "skills": [
    {
      "category": "Category Name",
      "skills": ["Skill 1", "Skill 2"]
    }
  ],
  "projects": [
    {
      "title": "Project Name",
      "description": "Project description",
      "tech": ["React", "TypeScript"],
      "github": "https://github.com/username/repo",
      "demo": "https://project.example.com",
      "image": "/assets/projects/screenshot.png"
    }
  ],
  "contact": {
    "email": "your.email@example.com",
    "mobile": "your-phone-number",
    "linkedin": "your-linkedin-url",
    "github": "your-github-url"
  }
}
```

A few things to know when editing it:

- **Multiple roles at one company**: leave `company` as `""` on the roles that follow. They are grouped under the company of the role above, so the first entry must have a company.
- **Work periods** are written as `"Sep 2025 – Present"` or `"Nov 2023 – Aug 2025"`. The length of each role ("1 yr 4 mos", counting the first and last month) and the total at each company are worked out from them, and "Present" counts up to the current month.
- **Education** entries are grouped by `institution` automatically.
- **`github`** is optional on projects and contact. **`tech`**, **`demo`** and **`image`** are optional on projects; `image` is a path to a file in `public/`.
- **Skill highlighter**: a skill can be selected when it's mentioned, as a whole word, in a work bullet, a project description or a project's `tech` list. Other skills show as plain badges. To make one selectable, mention it in a bullet or add it to a project's `tech`.
- **`site.description`** plus your name has to fit in 160 characters, which is roughly where search engines cut descriptions off.
- **Checked automatically**:
  - `npm run build` fails if a field is misspelled, missing or the wrong type.
  - `src/tests/resumeData.test.ts` fails on blank values, invalid links or email, duplicate entries, work periods it can't read, and project images that don't exist.

### Add Resume Files

Place your CV files in `public/assets/cv/`. The download links point to the paths in `src/data/cvFiles.ts` (`Vince_Ocampo_CV.pdf` and `Vince_Ocampo_CV.docx`), so update them if you rename the files. A test fails if a link points to a file that doesn't exist.

### Page Title and Link Previews

The page title, description, canonical link, link-preview (Open Graph) tags and schema.org `Person` data are generated from `resume.json` at build time. The `resume-head` plugin in `vite.config.ts` puts them where `index.html` has `<!-- resume-head -->`, so don't add them to `index.html` by hand.

The preview image, `public/og-image.png`, is drawn by hand. Update it when you change the name or headline.

### Analytics

`<Analytics />` in `App.tsx` records page views in production. Turn on Web Analytics for the project in the Vercel dashboard, then redeploy. CV downloads are also sent as a `CV download` custom event, but Vercel only records custom events on Pro and Enterprise plans.

### Customize Styling

- **Colors, layout and typography**: Tailwind classes in the components
- **Global defaults** (font, base styles): `src/index.css`, inside `@layer base` so component classes always take priority

## Testing

```bash
# Watch mode
npm run test

# Run once
npm run test:run

# Run once with coverage (report also written to coverage/index.html)
npm run test:coverage
```

Coverage thresholds are set in `vite.config.ts`, and the run fails if coverage drops below them.

## Continuous Integration

Every push to `master` or `develop`, and every pull request into `develop` (such as Dependabot's), runs [cicd.yml](.github/workflows/cicd.yml). Pull requests from `develop` to `master` show the result of the push run for the same commit:

1. Lint (`npm run lint`)
2. Tests with coverage thresholds (`npm run test:coverage`)
3. Production dependency audit (`npm audit --omit=dev --audit-level=high`)
4. Type-check and build (`npm run build`)

Dependabot opens dependency update PRs against `develop`: npm weekly, with minor and patch updates grouped into one PR, and GitHub Actions monthly.

## Build & Deployment

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Deploy automatically on every push to master

## Author

**Vince Ocampo**
- Email: vinceocampo711@icloud.com
- LinkedIn: [linkedin.com/in/vince-ocampo-1050a41a5](https://www.linkedin.com/in/vince-ocampo-1050a41a5)
- GitHub: [github.com/VAOcampo711](https://github.com/VAOcampo711)
