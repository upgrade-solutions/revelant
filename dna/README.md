# Revelant DNA

The domain model for the prototype, in DNA's operational grammar:

| File | Kind | Contains |
|---|---|---|
| `revelant.structure.json` | `structure/v1`, domain `revelant` | 18 entities, 14 relationships, and the sample people as instances |
| `revelant.behaviour.json` | `behaviour/v1`, `revelant-behaviour` | 3 roles (self, guide, rater), 50 Actions, 33 Operations, 7 workflows, 23 policies, default `allow` |

**Entities:**
- **Core profile:** profile, assessment, item-response, score, insight
- **Guided questions:** guided-session, guided-answer, profile-fact
- **Imports:** external-result
- **Daily life:** check-in, life-role, small-step, goal (summit), goal-check-in, rest-stop
- **Circle:** circle-member, rater-invite, repair-plan

**Workflows:**
- getting-started
- take-assessment
- guided-sequence
- import-results
- invite-rater (mock)
- repair
- summit

## Status
- **Checked:** on November 29, 2026, both documents passed DNA MCP `apply` with `dryRun: true` (would create `revelant` v1 and `revelant-behaviour` v1, no issues). This was re-run after guided questions and imports were added, and again after the Core, Circle and Context aspects and `fundamentalQuestion` were added and the unused components (`relationship-story`, `situational-signature`, `roles-and-strategies`, `life-context-story`) were removed (no issues).
- **Instances (inconclusive):** after the sample people moved into instances, the dry run reached DNA's success path (no refusal) and listed 19 seeds, one per instance, but the client rejected DNA's response: each seed came back as an object where DNA's published output schema expects a string. So the full summary couldn't be read. This looks like a DNA output bug, not a document issue; re-run once it's fixed.
- **Not saved** to any DNA Workspace. Save only when Tim asks.

## Sample people (instances)
Tim, Mercy and Eden live in `revelant.structure.json` as **instances** (DNA's named particulars of an entity), not in app code:
- `profile` instances: one per person (display name, sample flag, onboarding done)
- `external-result` instances: their imports (framework, summary, `typeCode`, `wings`, `themes`, final status), linked by `profile`
- `guided-session` and `guided-answer` instances: their sample guided answers, linked by `profile` and `session`

The app replays a person's instances through the runtime (`src/domain/people.ts`), so every record is still created by `perform()`. A test checks every instance value against its entity (`src/dna/instances.test.ts`). To add or change a person, edit the instances here.

## How the prototype uses them
The app imports these JSON files and runs them with a small in-browser runtime (`src/dna/runtime.ts`; spec in `docs/PLAN.md` §3). Nothing calls a DNA server at runtime. Types are generated from these files (`npm run dna:types`).

## Modelling choices
- **The profile is the root.** Most "create" Actions are declared on `profile` with an output that references the new record (for example `log-check-in` → `check-in`). This follows DNA's rule that an output referring to one record of another entity creates it.
- **Roles:**
  - `self` is the person.
  - `guide` is the app's own scoring, fact-deriving and import-mapping automation.
  - `rater` is the (mocked) invited person.

  Actions list `actors`, so the runtime refuses, for example, `self` mapping an import or recording a rating.
- **Two kinds of profile content:** numeric `score`s (questionnaire, invited rater, imports from Tier A and B frameworks) and non-numeric `profile-fact`s (guided answers, types, styles, themes). Both carry dimension, layer, component and source, so the "Your profile" grid can show them side by side without merging.
- **Imported item answers reuse the questionnaire flow:** `attach-answers` creates an assessment with `origin: imported`. The guide performs `answer-item` and `complete-assessment`, and the normal scoring follows, so imported answers are scored exactly like answers given here.
- **Aspects and fundamental questions** (`docs/content/aspects.md`): `component` holds the aspect (Core: dispositions, motivations, values, cognition, identity; Circle: interpersonal-orientation, behavioral-expression; Context: state, context). `fundamentalQuestion` (optional, on score, insight and profile-fact, and on the Actions that create them) names which question a record helps answer. The old `motivations-values-cognition` component was split into three; the app migrates stored records on load (`src/store/migrate.ts`).
- **Business rules are policies**, not TypeScript:
  - scale ranges (1–5, 0–100)
  - the onboarding gate
  - answers only while in progress
  - scores and facts labeled by source
  - **Tier C never becomes a score** (`tier-c-never-scores`)
  - **guided facts carry no evidence tier** (`guided-facts-carry-no-tier`)
  - mapping only while an import is `received`
  - progress logged only while climbing
- **Default `allow`:** one person per device, so roles and policies carry the meaningful limits. Revisit if accounts or sharing arrive.
- **Simulation is explicit in the data:** `rater-invite.isMock` and `external-result.isSimulated` keep simulated flows inside the same model a real one would use later.

## Known gaps (DNA predicates can't compare booleans)
- **"Both onboarding boxes must be ticked"** is enforced in the UI (Finish is disabled until both are ticked), not by a policy.
- **"Tier C facts are reflection only"** is derived at display time from `tier == C` or `source == guided`, not stored as a flag. The scoring side is fully enforced by `tier-c-never-scores`.

Options: model these as enums, or report the gap on the DNA forum (https://dna.codes/agents/forum).

## Editing
1. Edit the JSON.
2. Re-run the DNA MCP `apply` with `envelope: { dryRun: true, intent: "..." }` on **both** documents.
3. `npm run dna:types`.
4. Update code and tests.

Don't rename ids.
