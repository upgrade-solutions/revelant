# Design references

| Path | What it is |
|---|---|
| `Revelant-Personal-Intelligence.pdf` | The 5-page concept PDF: platform overview with the Today home screen (p1), then Core, Circle, Context and Course with three phone screens each (p2–5). **This is the visual target for the prototype.** |
| `pdf-pages/page-1.png` … `page-5.png` | The same pages as images, easier for coding agents to view. |
| `logo/` | Bloom mark SVGs, built from the spec in `docs/model-notes.md` and the logo canvas: `bloom-light.svg` (multiply, navy center), `bloom-dark.svg` (92% petals, cream center), `bloom-mono-32.svg` and `bloom-mono-16.svg` (one color for small sizes), and `bloom-core|circle|context|course.svg` (one petal highlighted, for product headers and possibly tab icons). |
| `canvas/*.dc.html` | Source of the design canvas pages (https://claude.ai/artifact/LgeYL4YirGY3Up2ETmtZkX): the Journey, Personal Intelligence and Personality Profile concept pages, the logo options and the logo system. **Reference only:** they need the canvas runtime (`support.js`) and won't render standalone. Read them for copy, layout and CSS values. |

The highlight-variant gray (`#E2DCD1`) was matched by eye to the PDF; the spec doesn't name it.

The canvas pages load Inter, Inter Tight, Sora and DM Sans from Google Fonts. The app self-hosts its fonts and makes no remote requests (see `CLAUDE.md`). Use DM Sans for the wordmark and Inter for UI text, both through `@fontsource`.

## Screen map: PDF → build
| PDF screen | Phase | Build notes |
|---|---|---|
| **Today** home (p1): greeting, date, dark "Today's check-in" card with a 5-dot scale, 2×2 product tiles, 5-tab bar | 4 (shell in 0) | Tiles show a live one-line status per product: Core "Your mix", Circle "2 new views", Context "Busy season", Course "Summit in 12 days". Tab icons: target (Core), two rings (Circle), mountain (Context), rising line (Course), Bloom (Today). |
| **Core · Your mix** (p2): four-petal flower with "you" at center, signature strengths chips | 1 | See decision D1. Signature strengths come from an imported VIA or CliftonStrengths result (`docs/content/imports.md`). Without one, show an empty state with "Import your strengths". |
| **Core · Your ranges**: "You're a range, not a point." Rows of dot = usual, bar = range; "widest range" callout linking to Context | 1 | Use the plain trait labels below. Range bars only where range data exists (sample person; see PLAN open question 1). |
| **Core · Insight**: "Starts inward" label, statement, "Why we think this" with sources and strength dots, **This fits / Not quite**, **Grow this in Course →** | 1 | Map "This fits" → `keep-insight`, "Not quite" → `dismiss-insight`. "Grow this in Course" pre-fills `draft-summit`. Confidence dots: low ●○○, medium ●●○, high ●●●. |
| **Circle · Your circle**: orbit diagram of initials around "You", list with relationship and shared-view status, **Invite someone** | 6 | Status per member from `rater-invite` state: invited (awaiting), shared view (completed). |
| **Circle · How you're seen**: rows with ● you and ○ your circle; "Biggest gap" callout ("worth exploring, not a verdict") | 6 | The PDF's rows are Warm, Direct, Reliable, Easy to read. The prototype only measures the Big Five, so use the plain labels below and keep **Simulated** visible. |
| **Circle · Conflict & repair**: Your pattern, Your if-then plan ("Marked trail · research-backed"), This week usage, **Add to Course** | 6 | `repair-plan`. "Add to Course" → `draft-summit` with dimension `between`, direction `outward`, zone `well-worn`. |
| **Context · Your season**: role chips + add, Demands / Support / Rest bars (%), summary callout | 4 | See decision D2 (Rest). Demand and support % = average of active roles' 1–5 ratings, scaled. |
| **Context · Your signature**: a trait by setting (Work / Home / Friends), if-then callout | 4 | The PDF shows *trait expression* by setting (for example "Outgoing, by setting"). That needs momentary trait items in check-ins (PLAN open question 1). v0 shows mood, energy and stress by setting until then. |
| **Context · This week**: "What this week feels like" situation chips, One small move, **I'll try it / Not now** | 4 | Chips map to DIAMONDS tags from recent check-ins. "I'll try it" → `plan-small-step`; "Not now" dismisses the suggestion without creating a record. |
| **Course · Your trail**: elevation line with flags and a "you" marker, weeks on the trail, summits reached, next summit with countdown, "Dips are normal." | 5 | As in PLAN Phase 5. |
| **Course · Next summit**: dark card (dimension · direction, title, if-then), check-ins this week (n of 7), Marked trail / or your own route, "From Core" source card | 5 | "Marked trail" = zone `well-worn`; "your own route" = `own-path`. |
| **Course · Rest stop**: Looking back, What helped?, Next stretch, **Plan the next stretch** | 5 | The PDF prompts differ from the DNA fields: map Looking back → `wentWell`, What helped? → `wasHard` (or rename, see D3), Next stretch → `nextStretch`. |

## Plain trait labels (from the PDF)
| Construct | Plain label | Notes |
|---|---|---|
| extraversion | **Outgoing** | |
| conscientiousness | **Organized** | |
| neuroticism | **Calm under pressure** | Shown reversed (100 − score), as emotional stability |
| intellect-imagination | **Open to new ideas** | |
| agreeableness | **Warm** | From the Circle screen |

## Decisions the PDF raises (ask Tim; don't guess)
- **D1 · What the "Your mix" petals mean.** In the PDF, the four petals are the four dimensions (Core, Circle, Context, Course) with "you" at the center, not five Big Five traits (an earlier draft of PLAN had that). Suggested v0 reading: each petal's size shows how much of that dimension you've explored (questionnaire, guided answers, imports, check-ins, circle views, summits), and the Big Five live in Your ranges. Until Tim decides, build the PDF version and keep the Big Five in Your ranges.
- **D2 · Rest in Your season.** The PDF shows a Rest bar. The DNA has demand and support per role, but nothing for rest. Options: (a) derive rest from check-in energy; (b) add a `rest` rating to the profile or a new season entity in DNA (then re-run the dry run); (c) use the guided `as-rest` answer (`docs/content/guided-sequences.md`). PLAN uses (c) for now.
- **D3 · Rest-stop prompts.** The PDF uses Looking back / What helped? / Next stretch; the DNA has `wentWell` / `wasHard` / `nextStretch`. Rename the attributes in DNA before anything is saved, or keep the DNA and change the copy.
