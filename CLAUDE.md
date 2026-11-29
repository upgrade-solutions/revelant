# CLAUDE.md: Revelant prototype

Read this first. Then read `docs/PLAN.md` (what to build, phase by phase) and `docs/model-notes.md` (what Revelant is). Content lives in `docs/content/`; `docs/content/aspects.md` defines the aspects and fundamental questions that every answer, import and score leads to. The visual target is the concept PDF in `docs/design/`; `docs/design/README.md` maps its screens to the build, and the Bloom SVGs are in `docs/design/logo/` (use them; don't redraw the logo).

## What this is
A frontend-only prototype of **Revelant: Personal Intelligence**. People open it in a browser, explore their personality across four dimensions (Within, Between, Around, Through), and can wipe everything at any moment. There is no backend, no accounts and no network calls. Data lives in `localStorage` on the person's device.

## Stack
- Vite + React + TypeScript (`strict: true`, no `any` without a comment explaining why)
- React Router with `HashRouter` (works on any static host and behind ngrok)
- Vitest for tests
- Hand-written SVG for charts and the Bloom mark. No chart library.
- `@fontsource/dm-sans` for type (self-hosted; no requests to Google Fonts)
- Nothing else without a reason written in the PR or commit message.

## Rule 1: DNA defines, code implements
The domain model is `dna/revelant.structure.json` (entities, attributes, states, relationships) and `dna/revelant.behaviour.json` (Actions, transitions, workflows, policies). These were checked against the DNA grammar with the DNA MCP `apply` dry run.

- **Every record change goes through the runtime:** `perform(actionId, { actor, targetId?, input })` in `src/dna/runtime.ts`. UI code never mutates records directly.
- **The only exceptions** are device-level operations that sit outside the business model: clear all data, export, import, and loading sample data. Even sample data is created by performing Actions, so it exercises the runtime.
- **To change behaviour** (a new state, a new rule, a new field), edit the DNA JSON first. Then regenerate types (`npm run dna:types`), then change code. Never add a business rule in TypeScript that could be a policy.
- **After any DNA edit,** re-run the DNA MCP `apply` with `envelope.dryRun: true` on both documents. It must come back with no issues. Do **not** call `apply` without `dryRun` unless Tim asks to save.
- Ids in DNA are stable. Don't rename an entity, attribute, state or Action id without asking.

## Rule 2: storage
- One key: `revelant:v1`. The shape is in `docs/PLAN.md` (Runtime spec).
- Access only through `src/store/storage.ts` (`load`, `save`, `clearAll`, `exportJson`, `importJson`).
- "Clear all data" removes the key and returns to the welcome screen. It is reachable from Settings and from the onboarding screen, and is never more than two taps away.
- No cookies, no analytics, no third-party scripts, no remote fonts, no network requests at runtime.

## Rule 3: safety and wording (non-negotiable)
- Revelant is **self-understanding and coaching, never therapy, treatment or diagnosis.** Don't use those words for what the app does.
- Never put a clinical or pejorative label on the user or on people they describe (no "narcissist", "borderline", "toxic", "disorder").
- Crisis resources are always reachable: a small "Need help now?" link in Settings and in the app footer or menu. See `docs/content/safety.md`.
- If free text (check-in note, guided answer, rest stop, repair plan) matches a crisis phrase in `docs/content/safety.md`, show the safety card. Still save what they wrote, don't lecture, and don't store a flag about it.
- 18+ confirmation and the "not therapy, data stays on this device" notice are both required before anything else. The runtime enforces the onboarding gate with the `finish-getting-started-first` policy. The UI must only call `finish-onboarding` when both checkboxes are ticked; this is a known DNA gap, see `dna/README.md`.
- **No percentiles and no "compared with others".** There are no norms. Scores are positions on the scale (0–100), and the UI says so.
- **Every insight shows its source, evidence tier and confidence** and can be kept or dismissed. Insights include a cost as well as a strength (Barnum guard). See `docs/content/insight-templates.md`.
- Anything simulated (mock raters, imports, sample person) is labeled **Simulated** or **Sample** in the UI, every time it's shown.
- **Three sources, never merged:** questionnaire scores (You), guided facts (Guided: self-description, no tier) and imports (Imported, simulated) sit side by side on the grid with their own badges. Agreement and disagreement between them are shown, never averaged away.
- **Tier C (Enneagram, MBTI-style, DISC, unknown tests) is reflection language only:** never a number, bar or score in the UI. DNA enforces this with `tier-c-never-scores`.
- **Never add questions from proprietary tests.** Guided questions are original (`docs/content/guided-sequences.md`). Item-level imports only for open instruments (Mini-IPIP in v0).

## Rule 4: language and brand
- User-facing words: Within, Between, Around, Through; inward and outward; the hiking metaphor (trail, summit, rest stop, well-worn path, own path). Framework jargon stays underneath, available behind an "about this" disclosure.
- Plain, warm, concise copy. Start from strengths. Never moralize.
- Brand tokens are in `docs/model-notes.md` → Brand. Product colors: Core coral `#E9785D`, Circle gold `#F2C66D`, Context periwinkle `#7C86B8`, Course teal `#4E9A86`. Navy `#141A33`, cream `#FAF7F2`, muted `#4A5068`, lines `#ECE6DC`.
- Mobile-first. On desktop, center a phone-width column (max ~440px).

## UI library
`@dna/ui-library` is referenced from its local checkout at `../../dna-codes/dna-codes-platform/packages/ui-library` (a Vite alias plus tsconfig `paths`), not installed from npm. Change it in that repo, not here; never copy its files into this one.

## Commands
- `npm run dev`: Vite dev server
- `npm run build && npm run preview`: production build
- `npm test`: Vitest
- `npm run dna:types`: regenerate `src/dna/generated.ts` from `dna/*.json`
- Share with testers: `npm run preview -- --host` + `ngrok http 4173`. Allow the ngrok host in `vite.config.ts` (`preview.allowedHosts` / `server.allowedHosts: ['.ngrok-free.app']`).

## Definition of done (every phase)
- `npm run build` and `npm test` pass with no TypeScript errors.
- The phase's acceptance criteria in `docs/PLAN.md` are met. Check them in the browser, not just in tests.
- "Clear all data" still returns the app to a clean first-run state.
