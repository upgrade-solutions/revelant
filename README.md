# revelant: Personal Intelligence prototype

A frontend-only prototype of Revelant: explore your personality across **Within, Between, Around and Through**, with everything stored only in your browser.

**Status:** Phase 0 built, plus guided questions in all four products, simulated imports (samples + file), and two sample people (Tim, Mercy) replayed through the DNA runtime. Start here:
1. `CLAUDE.md`: rules for whoever builds this (people or coding agents)
2. `docs/PLAN.md`: architecture, runtime spec, phases with acceptance criteria
3. `docs/model-notes.md`: what Revelant is (model, products, brand)
4. `docs/content/`: questionnaire items, guided question sequences, import mapping + sample files, insight templates, safety content
5. `docs/design/`: concept PDF (+ page PNGs), Bloom logo SVGs, design canvas source, screen map
6. `dna/`: the domain model (DNA structure + behaviour), checked with the DNA MCP
7. `@dna/ui-library` is referenced from `~/Apps/dna-codes/dna-codes-platform/packages/ui-library` (see `vite.config.ts`), not copied in

## Handing off to Claude Code
Open this folder in Claude Code and start with:

> Read CLAUDE.md and docs/PLAN.md, then build Phase 0. Stop when its acceptance criteria pass and show me.

Connect the DNA MCP in that harness too, so it can re-check the DNA after any edit.

## Running it (once built)
```bash
npm install
npm run dev                         # local
npm run build && npm run preview -- --host
ngrok http 4173                     # share with testers
```
Each tester's data lives in their own browser, under that URL's origin. A new ngrok URL means a fresh, empty app. Settings › Export saves a copy.

## Privacy, in one line
No accounts, no server, no analytics. Settings › Clear all data erases everything.

## Deploying (GitHub Pages)
`.github/workflows/deploy.yml` tests, builds and publishes `dist/` on every push to `main`. In the repo's Settings › Pages, set **Source** to **GitHub Actions**.
- The build uses relative asset paths (`base: './'`) and `HashRouter`, so it works at any Pages URL with no rewrites.
- Each visitor's data lives in their own browser, under the Pages origin.
- `@dna/ui-library` is referenced from a local checkout that CI doesn't have. Its reference test is skipped there, and the app doesn't import the library yet. Before app code imports it, give CI a way to get it (a published package or a checkout step).
