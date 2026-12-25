# brianhsu-portfolio

Brian Hsu's portfolio at [brianhsu.info](https://brianhsu.info): a proof-of-work site framed as a fictional desktop OS, where each object leads to a real case study.
Product language and intent live in `CONTEXT.md`; the original design notes are in `systemdesign.md`.

## Stack

Next.js (App Router) and React 19, TypeScript, Tailwind CSS 4, Framer Motion and anime.js, Zustand for window state, Vitest with jsdom.
Deployed on Vercel from `main`; the only server code is the chat route in `src/app/api/chat/route.ts`.

## Develop

```bash
npm ci
npm run dev        # http://localhost:3000
```

Node 22 matches CI.
On `/mac`, screens narrower than the `md` breakpoint get the mobile feed (`src/components/mac/mobile/MobileView.tsx`) instead of the desktop.
The chatbot only renders in production builds, because it needs API keys.

## Checks

CI (`.github/workflows/ci.yml`) runs these on every PR; run them before pushing:

```bash
npm run lint       # must be clean, warnings included
npx tsc --noEmit
npm test
npm run build
npm run test:e2e   # Playwright against that build; `npx playwright install chromium` once
```

## Where things live

- `src/data/profile.ts` - the single source of truth for name, education, experience, skills, and contact links. Home, About, Contact, the mobile feed, the terminal, the code viewer, and the chatbot prompt all read from it.
- `src/data/projects/*.json` and `index.ts` - case studies. `comingSoon: true` hides an entry everywhere, including slug lookups.
- `src/lib/chatPrompt.ts` - builds the chatbot's system prompt from the data above and sanitizes incoming chat history.
- `src/app/(site)/` and `src/components/site/` - the website, with its own fonts, theme values and styles in `site.css`.
- `src/app/mac/` and `src/components/mac/` - the desktop at `/mac`: `shell/` (desktop, dock, menu bar, boot screen), `window/` (window chrome, drag, resize), `apps/` (one component per app), `config/` (apps, desktop icons, folders, default layout), `projects/`, `mobile/`, `chat/`. Styles are in `mac.css`.
- The two worlds share content and `src/lib`, never components, and ESLint fails an import across. Each has its own root layout, so going from one to the other is a full page load and their styles never mix.
- `public/Resume.pdf` - the resume every "Resume" link serves.

## Content rules

- Every claim on the site must match Brian's current resume. Never invent metrics, projects, or results; ask Brian when unsure.
- Change a fact once, in `src/data/profile.ts` or the project JSON; never hard-code it in a component.

## Chatbot

`POST /api/chat` tries OpenAI (`gpt-4o-mini`) first and falls back to Claude.
It needs `OPENAI_API_KEY` and `ANTHROPIC_API_KEY` set in the Vercel project.
Rate limiting is an in-memory map per server instance, so it is best-effort only.

## Deploy

Vercel builds every push; `main` deploys to production.
After a merge, confirm the live site serves the new commit before calling it done.
