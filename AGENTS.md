# brianhsu-portfolio

Brian Hsu's portfolio at [brianhsu.info](https://brianhsu.info): a website about his projects, and a desktop at `/mac` where you can try them.
`CONTEXT.md` says what each part is called and how it should feel. `README.md` has the steps for adding a project. `systemdesign.md` is the design from before the redesign, kept for reference.

## Stack

Next.js (App Router) and React 19, TypeScript, Tailwind CSS 4, Framer Motion and anime.js, Zustand for window state, Vitest with jsdom.
Deployed on Vercel from `main`; the only server code is the chat route (`src/app/api/chat/route.ts`) and the Mac widgets' weather (`src/app/api/widgets/route.ts`).

## Develop

```bash
npm ci
npm run dev        # http://localhost:3000
```

Node 22 matches CI.
On `/mac`, a phone only gets "Open this on a computer" (`src/components/mac/shell/PhoneMessage.tsx`). The `phone` variant in `mac.css` decides what counts as one.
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

- `src/content/profile.ts` - the single source of truth for Brian's name, links, experience, education and skills on the website and in the chatbot.
- `src/content/projects/` - one file per project, listed in order in `index.ts`. The list, the pages, next and previous, and the chatbot read from it. `src/content/content.test.ts` fails on a repeated slug, a missing image, empty alt text or a leftover draft note.
- A project with a `mac` field shows up on the Mac, in the Projects folder and in Terminal. A class gets a folder with a note from `src/content/notes/`, which never contains code. Any other project opens an app of its own (`MacDemo` in `types.ts`).
- `src/content/boards/` - one board per project page, written as data with the helpers in `items.ts` and listed in `index.ts` by slug. Four sections at most. The page shows the second one unless `pageFrame` names another.
- `src/lib/chatPrompt.ts` - builds the chatbot's system prompt from the data above and sanitizes incoming chat history.
- `src/app/(site)/` and `src/components/site/` - the website, with its own fonts, theme values and styles in `site.css`.
- `src/components/board/` - draws a board at build time (`BoardCanvas`), and pans and zooms it (`BoardViewer`, `boardMotion.ts`, `gestures.ts`, with the math in `camera.ts`). `boards.test.ts` and `e2e/boards.spec.ts` fail on overlaps, text that does not fit, a fifth section or an arrow to nowhere.
- `src/components/site/home/` - what moves on Home: the street, the little guy and the light cord. `Street.tsx`, `Peeker.tsx` and `LittleGuy.tsx` put the drawings (`art/`) on the page as plain HTML, and `HomeLife.tsx` loads `life/` afterwards to move them, one file per part. The parts find each other by `data-home` and `data-joint` names, and `life.ts` stops them all. Styles are in `src/app/(site)/home.css`.
- `src/components/site/home/lights.ts` - night on Home. `data-lights="off"` on the page is all there is to it, and leaving Home turns the lights back on.
- `src/components/site/laptop/` - the laptop on Home: its lid, its lock screen with the real time, and the message a phone gets instead. Nothing of the Mac loads until someone goes near the laptop.
- `src/components/site/laptop/dive/` - the way in: WebGL leans in to the laptop until its screen fills the window (`camera.ts`, `shader.ts`), then a ring crosses it. A first visit wakes the Mac up; someone who has been inside lands on the desktop they saw on the laptop. Without WebGL it is a fade (`Curtain.tsx`).
- `src/lib/macArrival.ts` - what the two worlds tell each other: how someone arrived, and what the desktop looked like. The Mac's side is `useArrival.ts`, and `data-part` names each part of the desktop.
- `scripts/laptop-preview.mjs` - photographs those parts for the laptop (`npm run laptop-preview`). Run it after changing how the desktop looks. The laptop's own pictures (`public/site/laptop-*.webp`) are Blender renders.
- `src/app/mac/` and `src/components/mac/` - the desktop at `/mac`: `shell/` (desktop, dock, menu bar, boot screen), `window/` (window chrome, drag, resize), `apps/` (one component per app), `config/` (apps, desktop icons, folders, default layout), `widgets/`, `clipboard/` (the Clipboard Manager), `chat/`. Styles are in `mac.css`.
- The two worlds share content and `src/lib`, never components, and ESLint fails an import across. Each has its own root layout, so going from one to the other is a full page load and their styles never mix.
- `public/mac/` - what the Mac's demos show. `docket/docket.js` is a built copy of Docket with sample tasks, made in its own private repo: replace it, never edit it. It runs in an iframe, so its styles stay out of the Mac.
- `src/lib/siteMetadata.ts` - what each page says to search engines and link previews. Every page calls `pageMetadata`. `src/app/sitemap.ts` lists the pages.
- `scripts/share-images.mjs` - makes each page's share image from the running site (`npm run share-images`). The content test fails when a project has none.
- `src/app/(site)/not-found.tsx` - the 404 page. `[...missing]` is there so that it shows for any address.
- `public/Resume.pdf` - the resume every "Resume" link serves.

## Content rules

- Every claim on the site must match Brian's current resume. Never invent metrics, projects, or results; ask Brian when unsure.
- Change a fact once, in `src/content/`; never hard-code it in a component.

## Chatbot

`POST /api/chat` tries OpenAI (`gpt-4o-mini`) first and falls back to Claude.
It needs `OPENAI_API_KEY` and `ANTHROPIC_API_KEY` set in the Vercel project.
Rate limiting is an in-memory map per server instance, so it is best-effort only.

## Stock widget

TradingView's free widget draws the stock (`src/components/mac/widgets/StockWidget.tsx`). It needs no key.
Their logo and link have to stay visible. If their script does not load, the widget hides.

## Deploy

Vercel builds every push; `main` deploys to production.
After a merge, confirm the live site serves the new commit before calling it done.
