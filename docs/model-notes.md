# Revelant: model notes for builders

*A condensed version of the Revelant project docs (Meta-Model v2, Personal Intelligence products and brand, gap analysis), November 2026. When something here and those docs disagree, the project docs win. Ask Tim.*

## Positioning
Revelant doesn't try to be more correct than any one personality framework. Its strength is **integration**: it gives every framework a shared map, so each one's insight can be placed, weighed against the evidence, compared with the others, and translated into one plain language. The mission is **hope and being seen**: people understand themselves better and grow.

- **Revelant** is the company and brand.
- **Personal Intelligence** is the platform: *a human grounding in the age of AI*.
- **One app, four products** (one per dimension), plus a **Today** tab with a daily check-in that feeds all of them.

## The four dimensions
| Plain word | Formal name | Question | Product | Color |
|---|---|---|---|---|
| **Within** | Intrapersonal | What is happening within me? | **Core** | Coral `#E9785D` |
| **Between** | Interpersonal | How do I relate to others? | **Circle** | Gold `#F2C66D` |
| **Around** | Contextual | How do my circumstances and I meet? | **Context** | Periwinkle `#7C86B8` |
| **Through** | Developmental | How am I growing over time? | **Course** | Teal `#4E9A86` |

Within, Between and Around describe a person **at one moment** (a snapshot). **Through** is time: the path across many snapshots, where maturity happens.

## The grid: four layers per snapshot dimension
| | **State** (now) | **Trait** (generally) | **Adaptation** (wants and strategies) | **Narrative** (story) |
|---|---|---|---|---|
| **Within** | State: mood, energy, stress | Dispositions: traits and temperament (emotional stability, conscientiousness, openness, strengths) | Motivations (needs, drives, goals, fears) · Values (principles, priorities) · Cognition (attention, interpretation, decision-making) | Identity: self-concept, personal narrative, roles |
| **Between** | Relational state: closeness, tension, felt safety | Interpersonal orientation (broad): agreeableness, extraversion, honesty–humility | Interpersonal orientation (strategies): attachment, trust, closeness, conflict · Behavioral expression: observable action and communication | Relationship story |
| **Around** | State: mood, arousal, stress, energy, momentary motivation · Context: the situation as perceived (DIAMONDS), demands, events | Context: when tendencies shift across situations (situational signature) | Context: roles, relationships, culture, incentives | Context: life-context story |

In DNA, `component` uses these ids: `state`, `context`, `dispositions`, `motivations`, `values`, `cognition`, `identity`, `interpersonal-orientation`, `behavioral-expression`, `relationship-story`, `situational-signature`, `roles-and-strategies`, `life-context-story`.

**Aspects and fundamental questions:** Core, Circle and Context are organized as aspects, each answering fundamental questions ("What drives me?", "How do I navigate disagreement and conflict?"). Every score, fact and insight names the question it helps answer (`fundamentalQuestion`). See `docs/content/aspects.md`.

**From moments to patterns (Whole Trait Theory):** many States average out to Dispositions. How much a person shifts across situations is their situational signature. Both the average and the spread are stable characteristics.

## The signal loop
- **Inward:** what reaches me from others and from my circumstances.
- **Outward:** what I send to others and into my circumstances (observable behavior).
- **Within is where signals get interpreted.**

The loop runs: signal arrives → interpreted → response goes out → it becomes someone else's signal or changes circumstances → repeat (Through). The space between inward and outward is **where agency lives**, which is central to the hope mission. Insights say whether a pattern starts **inward** ("you tend to read neutral feedback as criticism") or **outward** ("your directness can land as harsh"). In DNA, `insight.direction` is `inward | outward | interpretation`.

## Integration rules (apply to every insight)
1. **Place, don't merge.** Never treat two frameworks' scores as interchangeable.
2. **Respect each framework's native claim.**
3. **Weigh by evidence:** Tier A can drive scores. Tier C supplies only language for reflection, clearly labeled.
4. **Agreement is a signal**, and confidence goes up.
5. **Disagreement is information** (including self vs. others' view). Show it as a tension worth exploring.
6. **Keep what was observed separate from how it's interpreted:** every insight names its component, direction, source and confidence.
7. **Translate into the user's language.**
8. **Guard against the Barnum effect:** insights are specific enough to be wrong, linked to their data, and include unflattering findings.

**Evidence tiers (provisional):** A = well-replicated, suitable for measurement (Big Five / HEXACO, circumplex, attachment, Schwartz, SDT). B = supported but narrower (VIA, narrative identity, DIAMONDS, hope theory, CliftonStrengths). C = popular, limited or disputed evidence (Enneagram, MBTI, DISC), used for reflection only. The prototype uses only Mini-IPIP (Big Five, Tier A).

## Through: maturity and growth
**Definition (decided):** *Maturity is cultivating the positive, the good and the growth in each dimension (within, between and around) over time.*

| Zone | What it is | How Revelant responds |
|---|---|---|
| **Well-worn path** | Growth directions research links to healthy functioning | Recommend with confidence; explain the evidence plainly |
| **Own path** | A direction research hasn't mapped, or one that departs from the usual | Welcome it as exploration: "the evidence is thin here, we'll learn as we go." Same tools: if-then plan, check-ins, review |
| **Out of bounds** | Illegal, or harmful to self or others | Don't support. If the harm is to the person, give the safety response, not a lecture |

**Well-worn paths (use for summit suggestions):**
| Dimension | Inward growth (reading signals) | Outward growth (sending signals) |
|---|---|---|
| **Within** | Accurate self-knowledge; noticing and regulating emotion; a coherent life story with room for growth | Actions that match values; a sense of agency and hope; kind, honest self-talk |
| **Between** | Reading others accurately and generously; empathy and perspective-taking; trust where it's earned | Honest communication and healthy boundaries; repair after conflict; caring for and contributing to others |
| **Around** | Seeing what a situation actually calls for; recovering after hard times | Flexibility in how you respond; choosing and shaping situations; investing in meaningful roles |

Reading the markers:
- Growth isn't "more of a trait."
- Track the path, not one snapshot.
- Growth is uneven, and recovery speed is itself growth.
- Growth in one dimension can briefly strain another.
- **Start from strengths.**

**How change works:** if-then plans (implementation intentions) have the best evidence for deliberate change (Hudson & Fraley, 2015). Change moves fastest in State, then Adaptation and Narrative; Traits shift over months, not days.

## Harm and safety (summary)
**Five responses, lightest to firmest:**
1. Support.
2. Support and name the risk once.
3. Slow down and explore.
4. Decline harm to others or illegal paths.
5. **Safety response:** stop coaching, respond with care, give crisis resources.

The prototype has no AI conversation, so it only needs response 5's resources plus careful wording everywhere. See `content/safety.md`.

**Revelant's own harms to avoid:**
- labeling people
- encouraging dependence on the app
- false certainty (Tier C or inferences presented as fact)
- data misuse (here, nothing leaves the device)

**Legal posture:** self-understanding and coaching, never therapy or treatment (Illinois and Nevada restrict AI therapy). Crisis protocol expectations (California SB 243) apply to companion chatbots; the prototype isn't a chatbot, but it still ships crisis resources.

## The hike: plain-language map
| Model | On the hike |
|---|---|
| Within / Between / Around / Through | You, the hiker / your friends on the hike / terrain, weather and season / the hike itself, mile by mile |
| State / Dispositions / Adaptation / Identity | Your energy and footing today / your natural stride / skills, gear and route choices / your trail journal |
| Inward / outward | What reaches you on the trail / what you send back |
| Well-worn path / own path | Marked trails with cairns / offshoots you scout yourself |
| Summits / switchbacks / rest stops | Milestones you choose (many summits, not one top) / growth isn't a straight climb / check-ins to look back and plan |
| Out of bounds / rangers | Closed trails and cliff edges / real people who help (referral) |

## Product screens (from the Personal Intelligence PDF)
| Product | Screens |
|---|---|
| **Core** (Within) | Your mix (petal chart, signature strengths); Your ranges (usual + range per trait); Insights with source and confidence |
| **Circle** (Between) | Your circle (people + invite); How you're seen (self vs. invited others); Conflict and repair (pattern + if-then plan) |
| **Context** (Around) | Your season (roles, demands, support, rest); Your signature (shifts by setting); This week (situation + one small step) |
| **Course** (Through) | Your trail (elevation path, summits); Next summit (goal, if-then plan, check-ins, route type); Rest stop (weekly reflection) |

Creative directions: **Personal Intelligence** (navy, coral, gold) is the overall brand. **The Journey** (hiking, greens and mountain blues) is the voice for Course and onboarding. **Personality Profile** (soft lavender, peach, sage, dusty blue charts) is the visual language for Core. Design canvas: https://claude.ai/artifact/LgeYL4YirGY3Up2ETmtZkX

## Brand: the Bloom mark
Four overlapping petals (one per dimension) around a center that stands for "you".

```svg
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="50" cy="29" rx="15" ry="23" fill="#E9785D" style="mix-blend-mode:multiply"/>
  <ellipse cx="71" cy="50" rx="23" ry="15" fill="#F2C66D" style="mix-blend-mode:multiply"/>
  <ellipse cx="50" cy="71" rx="15" ry="23" fill="#7C86B8" style="mix-blend-mode:multiply"/>
  <ellipse cx="29" cy="50" rx="23" ry="15" fill="#4E9A86" style="mix-blend-mode:multiply"/>
  <circle cx="50" cy="50" r="6" fill="#141A33"/>
</svg>
```
- **Petals:** top = Core (coral), right = Circle (gold), bottom = Context (periwinkle), left = Course (teal).
- **Light backgrounds:** multiply blend; navy center `#141A33`.
- **Dark backgrounds:** petals at 92% opacity; cream center `#FAF7F2`.
- **Below 32px:** one-color version, navy petals with thin white gaps.
- **Product highlight:** one petal in color, the others light gray. Good for tab icons (open question in the product doc).
- **Wordmark:** lowercase "revelant", DM Sans 500, letter-spacing −0.04em.
- **Lockups:** horizontal (mark + wordmark); stacked (mark, wordmark, "PERSONAL INTELLIGENCE" in spaced capitals).
- **Core palette:** navy `#141A33`, cream `#FAF7F2`, muted text `#4A5068`, lines `#ECE6DC`.
