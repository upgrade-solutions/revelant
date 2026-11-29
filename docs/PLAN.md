# Revelant prototype: build plan

*November 29, 2026. Decisions agreed with Tim: frontend-only TypeScript; React + Vite; DNA written and checked through the DNA MCP; public-domain IPIP items only; "How you're seen" built as a mock; local run shared with ngrok for now. Added the same day: **guided inline questions** that build out the profile, and **simulated imports** of results and answers from other personality tests.*

## 1. Goal
A clickable prototype of the Personal Intelligence app that people can try in a browser:
- **One app with five tabs** (Today, Core, Circle, Context, Course), plus a **Your profile** view (tap "you" at the center of the Bloom) that shows everything known about the person, placed on the grid.
- **Three ways in**, all feeding the same profile:
  1. **Questionnaire:** Mini-IPIP, scored with its public key (Tier A).
  2. **Guided questions:** inline sequences of original questions, one at a time, that fill the rest of the grid (values, needs, relationship patterns, season, story). These are self-description, so they carry no evidence tier.
  3. **Imports (simulated):** results from other tests (Big Five, HEXACO, attachment, VIA, CliftonStrengths, Enneagram, MBTI-style, DISC, or anything else), placed by framework and evidence tier. Tier C becomes reflection language, never scores. Item answers are imported only for open instruments and re-scored here.
- **Daily life:** check-ins, season, summits, rest stops and a mocked "How you're seen".
- **All data on the device** (`localStorage`), clearable at any moment, exportable and importable as JSON.
- **A sample person**, so testers can explore every screen without answering anything first.
- **The model drives the code:** the DNA documents in `dna/` define entities, states and rules, and a small runtime carries them out.

Out of scope for the prototype: accounts, a backend, AI or LLM features, real invitations, real connections to other test providers, analytics, payments.

## 2. Architecture

```
dna/*.json ──(npm run dna:types)──▶ src/dna/generated.ts   (types)
     │
     └──(import JSON)──▶ src/dna/runtime.ts  ── perform(), query(), available()
                                 │
                                 ▼
                         src/store/storage.ts  ── localStorage "revelant:v1"
                                 │
                 src/store/useStore.ts (useSyncExternalStore)
                                 │
     src/features/* (Today, Core, Circle, Context, Course, Profile, Import, Settings)
                                 ▲
     src/domain/*  (scoring, insights, facts, imports, signature, sampleData, mockRater)
     src/content/* (miniIpip, guidedSequences, insightTemplates, importMapping, safety, copy)
```

### Suggested layout
```
revelant/
  CLAUDE.md  README.md
  dna/                 revelant.structure.json, revelant.behaviour.json, README.md
  docs/                PLAN.md, model-notes.md, content/*.md, content/import-samples/*.json, design/
  public/samples/      (copied from docs/content/import-samples)
  scripts/dna-types.ts
  src/
    main.tsx  App.tsx
    dna/       load.ts  generated.ts  runtime.ts  conditions.ts  *.test.ts
    store/     storage.ts  useStore.ts  *.test.ts
    content/   miniIpip.ts  guidedSequences.ts  insightTemplates.ts  importMapping.ts  safety.ts  copy.ts
    domain/    scoring.ts  insights.ts  facts.ts  imports.ts  parsePaste.ts  signature.ts
               sampleData.ts  mockRater.ts  agreement.ts  *.test.ts
    ui/        tokens.css  Bloom.tsx  PetalChart.tsx  RangeRow.tsx  TrailChart.tsx  SelfOtherChart.tsx
               TabBar.tsx  Card.tsx  InsightCard.tsx  FactCard.tsx  QuestionThread.tsx
               TierBadge.tsx  SimulatedBadge.tsx  SafetyCard.tsx  Likert.tsx
    features/  onboarding/  today/  core/  circle/  context/  course/  profile/  import/  settings/
```

## 3. Runtime spec (`src/dna/`)

### Stored shape (`localStorage["revelant:v1"]`)
```ts
type Store = {
  schema: 1;                       // bump + migrate when the shape changes
  dna: { structure: number; behaviour: number }; // DNA doc versions the data was written under (1, 1)
  records: Record<EntityId, DnaRecord[]>;
  history: HistoryEvent[];         // append-only, for the trail and debugging
};
type DnaRecord = {
  id: string;                      // crypto.randomUUID()
  entity: EntityId;
  values: Record<string, unknown>; // attribute name → value (state attribute is "status")
  createdAt: string; updatedAt: string; version: number;
};
type HistoryEvent = {
  at: string; action: ActionId; actor: RoleId; targetId?: string;
  createdIds: string[]; from?: string; to?: string;
};
```

### `perform(actionId, { actor, targetId?, input })`
Returns `{ ok: true, record, created }` or `{ ok: false, refusal: { kind, policyId?, message } }`. Steps, in order:
1. **Find the Action.** Unknown → refusal `unknown-action`.
2. **Actors.** If the Action lists `actors` and `actor` isn't one → refusal `not-an-actor`.
3. **Validate input** against the Action's `input` fields: type (`string`, `number`, `integer`, `boolean`, `datetime` = ISO string, `enum` values, `many` arrays, `reference` = id of an existing record of that entity), and `required` (defaults to true). Reject unknown fields. Failure → refusal `invalid-input` with field-level messages.
4. **Resolve the target.**
   - Transition with no `from` → a create Action: no target; a new record of the Action's entity is made in `transition.to`.
   - Otherwise `targetId` is required and must be a record of the Action's entity.
5. **Transition check.** If `transition.from` is set and the target's state isn't in it → refusal `wrong-state`.
6. **Policies.** Collect the policies whose `actions` include this Action id and whose `target` is absent, `revelant`, or `revelant/<this entity>`. Evaluate each `when` (see Conditions). If any applicable policy has effect `deny` → refusal `denied` with that policy's `description` as the message. Otherwise the default (`allow`) applies. `require_approval` and `route` don't appear in v0; throw if found.
7. **Apply.**
   - Create Action: new record; set attributes whose names match input fields; set the state attribute to `transition.to`.
   - Transition: set state to `to`, then copy input fields whose names match the entity's attributes (for example `completedAt`).
   - **Outputs that reference one record of another entity create that record:** set its attributes from matching input names; set its reference attribute that points at the Action's entity to the target's id (for example `item-response.assessment`, `profile-fact.result`); set its state attribute (if any) to `initial`. Return it under `created[outputName]`.
8. **Persist** in one `save()` call, append a `HistoryEvent`, and notify subscribers.

### Conditions (`conditions.ts`)
Support `predicate`, `allOf`, `anyOf`, `not`, `role`. Subjects:
- `target` = the target record's `values` (including `status`)
- `input` = the call's input
- `actor` = `{ id: "local", roles: [actor] }`
- `context` = `{ now }`

Ops: `eq`, `neq`, `lt`, `lte`, `gt`, `gte`, `in`, `notIn`. **A missing value makes `lt/lte/gt/gte/in` false and `notIn` true** (so an omitted optional `closeness`, `rating` or `tier` doesn't trip a rule). `group` and `related` aren't needed in v0: throw `unsupported-condition`.

### Other runtime functions
- `query(entity, filter?)`: records, newest first.
- `available(record, actor)`: Actions on the record's entity whose `actors` include `actor`, whose `transition.from` includes the record's state (or that have no transition), and that no policy denies **using only `target` conditions**. The UI uses this to decide which buttons to show. Input-based rules are only checked on `perform`.
- `workflowState(workflowId, record)`: maps an entity's state to the workflow state for display (for example goal `active` → summit `climb`).

### Type generation (`scripts/dna-types.ts`, run with `tsx`)
Emit `EntityId`, `ActionId`, `RoleId` unions; one `interface` per entity's values; one `<ActionId>Input` type per Action; and a `perform` overload so `perform('log-check-in', { input })` is fully typed.

### Tests that must exist
- Every Action with a `from` refuses from a wrong state.
- **Every policy** in `revelant.behaviour.json` (23) has at least one test that triggers it and one that doesn't. In particular, `tier-c-never-scores` refuses a tier C `map-score`, and `guided-facts-carry-no-tier` refuses a guided fact with a tier.
- Outputs create linked records (`answer-item` → `item-response.assessment`; `map-fact` → `profile-fact.result`; `add-fact` → `profile-fact.session`).
- The import pipeline for every sample file in `public/samples/` ends in `mapped` with the expected number of scores and facts, and the Mini-IPIP answers sample scores identically to answering the same values by hand.
- Clear → load gives an empty store; export → import round-trips exactly.

## 4. Phases and acceptance criteria

**Visual target:** `docs/design/Revelant-Personal-Intelligence.pdf` (page images in `docs/design/pdf-pages/`). `docs/design/README.md` maps each PDF screen to a phase and lists decisions D1–D3 that the PDF raises.

### Phase 0: Foundation
Scaffold, brand tokens, Bloom mark (use the SVGs in `docs/design/logo/`), DNA loader, runtime, storage, type generation, tab shell, Settings with export, import and clear.
- [ ] `npm run dev`, `build`, `test` work; strict TS, no errors.
- [ ] `src/dna/generated.ts` is generated from the JSON, never hand-edited.
- [ ] All runtime tests above that don't depend on later content pass.
- [ ] Settings: **Clear all data** (with one confirm) returns to Welcome. Export downloads `revelant-export-YYYY-MM-DD.json`. Import (of a Revelant export) accepts that file and rejects anything malformed with a friendly message.
- [ ] Tab bar with the five tabs and their icons; the Bloom center opens an empty **Your profile** view.

### Phase 1: Onboarding + Core questionnaire
- [ ] **Welcome:** Bloom, one-line promise, the hiking framing, "Start fresh" or "Explore a sample person".
- [ ] **Getting started:** optional name; two required checkboxes (18+; "Revelant is for self-understanding and coaching, not therapy. Your data stays on this device and you can erase it any time."). Calls `create-profile` then `finish-onboarding`.
- [ ] **Mini-IPIP questionnaire** (`docs/content/mini-ipip.md`): one item per screen, 5-point scale, back button, progress bar, can stop at any time (`abandon-assessment`). Each answer goes through `answer-item`.
- [ ] **Scoring** runs as the `guide` actor: `complete-assessment` → five `add-score` calls → `publish-results`.
- [ ] **Core › Your mix:** the four-petal picture from the PDF (decision D1 in `docs/design/README.md`); signature strengths come from an imported VIA or CliftonStrengths result when one exists, otherwise an empty state.
- [ ] **Core › Your ranges:** Big Five with plain labels (Outgoing, Warm, Organized, Calm under pressure, Open to new ideas); range bars only where range data exists.
- [ ] **Core › Insights:** from templates as the `guide` (`add-insight`), with source note, tier and confidence, plus **This fits / Not quite**. At least one insight names a cost or tension.

### Phase 2: Guided profile (inline questions)
Content: `docs/content/guided-sequences.md`.
- [ ] **Build your profile** card in Core, Circle, Context and Course opens that dimension's sequence as an inline thread: question card → answer control (chips, multi-select with limit, 1–5 scale, short text) → next question. Skip on every question; Stop for now on the sequence. A progress count shows.
- [ ] **Today › One question:** the next unanswered question from any sequence, answerable in place; it starts or continues that sequence's session.
- [ ] DNA flow: `start-guided-session` → `answer-question` × n → `complete-guided-session` → `add-fact` × n (guide) → `finish-facts`. Facts follow the templates exactly, have `source: guided` and no tier.
- [ ] **"Here's what we heard":** derived facts with **This fits / Not quite** (`confirm-fact`, `remove-fact`), grouped under the fundamental question each one helps answer.
- [ ] **Your questions** (Core and Circle): each fundamental question from `docs/content/aspects.md` with everything that helps answer it, from every source. Every guided question shows which fundamental question it helps answer.
- [ ] Hand-offs work: bc-conflict → "Turn this into a repair plan"; tp-direction → "Draft a summit" (pre-filled).
- [ ] Free-text answers pass through the safety check.
- [ ] **Your profile** view: a grid of Within, Between and Around rows × State, Trait, Adaptation and Narrative columns, plus a Through strip. Each cell lists its scores and facts with source badge (You / Imported / Guided / Simulated rater), tier badge, confidence, and *reflection only* styling for Tier C and guided items. Empty cells invite the sequence or questionnaire that fills them.

### Phase 3: Imports (simulated)
Content: `docs/content/imports.md`, samples in `docs/content/import-samples/` (copy to `public/samples/`).
- [ ] **Import** entry point in Your profile and Settings: choose a test (or "Something else"), then Sample, File, Paste or Manual.
- [ ] All 9 sample files import end to end: `import-result` → guide maps (`map-score`, `map-fact`, or `attach-answers` + guide `answer-item` × 20 + `complete-assessment` + scoring) → `finish-mapping`.
- [ ] **Paste** recognizes four-letter types, Enneagram types, DISC letters, `Trait: number` lines and one-per-line theme lists, shows what it recognized, and falls back to Manual.
- [ ] **Review screen** ("Here's where this lands on your map") lists every piece with dimension chip, tier badge and agreement note, then **Add to my profile** / **Discard**. "Something else" Q&A pairs get "Where does this belong?" chips before mapping.
- [ ] **Agreement:**
  - Imported Big Five vs. own Mini-IPIP: within 15 points shows "These agree" and raises insight confidence to high.
  - Otherwise "Worth exploring".
  - MBTI-style leanings vs. Big Five show "points the same / a different way", with no merge.
- [ ] **Simulated** label on every import and everything derived from it; discarded imports disappear from every view.
- [ ] Tier C never appears as a number or bar anywhere in the UI.

### Phase 4: Today + Context
- [ ] **Today:** check-in (mood, energy, stress on 1–5 faces or dots; setting; optional situation tags in plain words; optional note) through `log-check-in`. Shows today's check-ins, a 7-day sparkline, the One question card and product tiles (per `docs/design/README.md`).
- [ ] **Safety:** a crisis phrase in the note shows the safety card (`docs/content/safety.md`); the check-in still saves.
- [ ] **Context › Your season:** add, edit and end life roles (demand and support 1–5); Demands / Support / Rest bars (Rest from the guided `as-rest` answer unless D2 decides otherwise).
- [ ] **Context › Your signature:** computed from check-ins (`src/domain/signature.ts`), not stored. Needs at least 7 check-ins across at least 2 settings, with at least 3 per setting; only differences of 0.75 points or more show. Compare with guided as-best / as-hard when both exist.
- [ ] **Context › This week:** situation chips from recent check-in tags; one small step (`plan-small-step`); **I'll try it / Not now**; then done or skipped.

### Phase 5: Course
- [ ] **Next summit:** draft with dimension, direction, zone and an if-then plan. Well-worn suggestions come from `model-notes.md` §Through with a one-line evidence note. Own path is labeled "exploration: evidence is thin here, we'll learn as we go". Pre-fill from kept insights, confirmed facts and the tp-* answers.
- [ ] Lifecycle buttons come from `available()`: start, log progress, pause, resume, reach, release (framed kindly).
- [ ] **Your trail:** elevation-style line over weeks from `history` and goal check-ins; summits as flags; "Dips are normal."
- [ ] **Rest stop:** weekly reflection (`write-rest-stop`); past rest stops listed.

### Phase 6: Circle (with the mock)
- [ ] **Your circle:** orbit view and list; add and remove people.
- [ ] **How you're seen (mock):** `invite-to-rate` (`isMock: true`) → `send-invite` → **Simulated** banner and a "Simulate their answers" button → `mockRater.ts` as `rater`: five `record-rating` calls, then `finish-rating`. Deterministic per member: self score ± up to 20 points, with visible traits (extraversion, agreeableness) closer to self than less visible ones (neuroticism), following Vazire's SOKA pattern.
- [ ] Self vs. others rows; differences of 15 points or more → "Biggest gap… worth exploring, not a verdict".
- [ ] **Conflict & repair:** pattern + if-then (pre-filled from bc-conflict), practicing, retire, **Add to Course**.

### Phase 7: Sample person, polish, share
- [ ] **Sample person** ("Sam", labeled Sample everywhere), created only through `perform`:
  - a completed Mini-IPIP
  - all four guided sequences
  - 3 accepted imports (HEXACO, VIA, Enneagram) and 1 discarded (DISC)
  - about 21 days of check-ins across work, home and social
  - 3 life roles
  - 2 circle members with one simulated rating
  - 1 active summit with check-ins
  - 2 rest stops
  - range data for Your ranges
- [ ] A "Leave sample" action in Settings clears the store.
- [ ] Empty states, loading states, and refusals that show the policy's `description` in a friendly way.
- [ ] Accessibility: keyboard reachable, labels on inputs, text contrast at least 4.5:1, text equivalents for charts.
- [ ] Tester guide in `README.md`: what's simulated, how to clear data, the safety note about keyword matching, a feedback link, and the ngrok recipe.

## 5. Open questions (decide during the build; don't guess silently)
1. **Ranges for real users:** add 2–3 momentary trait items to the check-in (Whole Trait Theory experience sampling, for example "Right now I'm being… quiet ↔ outgoing")? That needs new `check-in` attributes in DNA. It would also let Your signature show traits by setting as in the PDF.
2. **Second scored instrument:** which public-domain IPIP scale fills the next cell (for example IPIP-HEXACO or an IPIP values or strengths scale)? Expert review pending.
3. **More import formats:** real exports from specific test providers are out of scope, but worth listing which ones testers actually have.
4. **Feedback channel** for testers (form URL or email).
5. **Sample person:** name and story. "Sam" is a placeholder.
6. **Design decisions D1–D3** in `docs/design/README.md`.
7. **Persisting to a DNA Workspace:** the documents pass the dry run. Save them with `apply` only when Tim asks.
