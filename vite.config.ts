import { defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import resume from './src/data/resume.json' with { type: 'json' }
import { injectHeadTags } from './src/lib/seo.ts'

// Fills the <!-- resume-head --> placeholder in index.html with the title, description,
// link-preview tags and structured data, all generated from resume.json
const resumeHead = (): Plugin => ({
    name: 'resume-head',
    transformIndexHtml: (html) => injectHeadTags(html, resume),
})

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        resumeHead()
    ],
    test: {
        globals: true,
        environment: "jsdom",
        setupFiles: "./src/setupTests.ts",
        coverage: {
            provider: "v8",
            include: ["src/**/*.{ts,tsx}"],
            exclude: ["src/tests/**", "src/main.tsx", "src/setupTests.ts", "src/vite-env.d.ts", "src/types/**"],
            reporter: ["text", "html"],
            thresholds: {
                statements: 95,
                branches: 90,
                functions: 85,
                lines: 95
            }
        }
    }
})
