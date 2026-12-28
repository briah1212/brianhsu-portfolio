# Brian Hsu - Portfolio

The code behind [brianhsu.info](https://brianhsu.info).
It is two places in one site:

- **The website**: Home, Projects, a page for each project with a board you can open and move around, About and Contact.
- **The Mac** at [/mac](https://brianhsu.info/mac): a small desktop where the projects are things you can try. You get there by clicking the laptop on Home. It needs a computer; a phone gets a message instead.

## Stack

Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, anime.js and Zustand.
Tests run in Vitest and Playwright.
It is hosted on Vercel.

## Run it

```bash
npm ci
npm run dev        # http://localhost:3000
```

Use Node 22, like CI.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests |
| `npm run test:e2e` | Browser tests against the production build (`npx playwright install chromium` once) |
| `npm run share-images` | Makes the pictures shown when a page is shared, from the site running on port 3000 |

## Where things are

```
src/content/              the words: projects, boards, profile, viewer slides
src/app/(site)/           the website's pages
src/app/mac/              the Mac's page
src/components/site/      the website
src/components/board/     the boards
src/components/mac/       the desktop and its apps
src/lib/                  what both share
public/                   pictures, videos and the resume
```

## Add a project

1. Make `src/content/projects/<slug>.ts` from a similar one, and add it to `index.ts` where it belongs in the order.
2. Put its cover at `public/projects/<slug>/cover.webp`, 1600x1000.
3. Draw its board in `src/content/boards/<slug>.ts` and add it to `index.ts` there. Four sections at most. The page shows the second one; `pageFrame` picks another by its title.
4. To show it on the Mac, fill in `mac`. A class gets a folder with a note from `src/content/notes/`. Anything else needs an app of its own: write it in `src/components/mac/apps/`, then add its id to `MacDemo` (`src/content/projects/types.ts`), `AppId` (`src/types/index.ts`), `src/components/mac/config/apps.ts` and `AppContainer.tsx`.
5. Make its share image: run `npm run build && npm start`, and `npm run share-images` in another terminal. Then run the checks above.

The project list, its page, next and previous, the sitemap, Terminal and the chatbot pick it up by themselves.
The tests say what is missing.

## Deploy

Vercel builds every push, and `main` is what brianhsu.info shows.
CI has to pass first: lint, types, unit tests, build and browser tests.

## Credit

Laptop model by Jonas Silva, used with permission and without a credit on the site.
