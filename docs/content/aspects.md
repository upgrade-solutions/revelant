# Aspects and fundamental questions

*Added November 29, 2026 (proposed by Tim).* Each product answers a small set of **fundamental questions**. Each question belongs to an **aspect**, the part of the person it describes. Everything Revelant learns lands on one aspect and names the fundamental question it helps answer:
- guided answers
- imported results
- questionnaire scores
- insights

This is where the questions lead: the person sees their fundamental questions filling in, source by source.

In DNA, the aspect is `component`. The fundamental question is `fundamentalQuestion`, an optional enum on `score`, `insight` and `profile-fact`, and an optional input on `add-score`, `record-rating`, `map-score`, `map-fact`, `add-fact` and `add-insight`.

## Core (Within · Intrapersonal)
| Aspect (`component`) | Definition | Grid layer |
|---|---|---|
| **Dispositions** (`dispositions`) | Relatively enduring tendencies in how a person thinks, feels, and behaves. Includes personality traits and temperament. | Trait |
| **Motivations** (`motivations`) | Needs, drives, goals, desires, fears, and incentives that influence what a person pursues or avoids. | Adaptation |
| **Values** (`values`) | Principles, priorities, and desired outcomes that a person considers important. | Adaptation |
| **Cognition** (`cognition`) | Characteristic patterns of attention, perception, interpretation, information processing, and decision-making. | Adaptation |
| **Identity** (`identity`) | A person's self-concept, personal narrative, sense of self, and understanding of their roles and characteristics. | Narrative |

| Fundamental question | id | Aspect |
|---|---|---|
| What am I generally like? | `what-am-i-like` | Dispositions |
| What drives me? | `what-drives-me` | Motivations |
| What matters to me? | `what-matters-to-me` | Values |
| How do I perceive and interpret the world? | `how-do-i-see-the-world` | Cognition |
| Who do I believe I am? | `who-am-i` | Identity |

## Circle (Between · Interpersonal)
| Aspect (`component`) | Definition | Grid layer |
|---|---|---|
| **Interpersonal orientation** (`interpersonal-orientation`) | Tendencies in relating to others, including attachment, trust, closeness, dominance, cooperation, affiliation, and conflict orientation. | Trait (broad) and Adaptation (strategies) |
| **Behavioral expression** (`behavioral-expression`) | Observable patterns of action and communication, particularly in social and relational contexts. | Adaptation |

| Fundamental question | id | Aspect |
|---|---|---|
| How do I form and maintain relationships? | `how-do-i-relate` | Interpersonal orientation |
| How do I respond to closeness, dependence, and vulnerability? | `how-do-i-handle-closeness` | Interpersonal orientation |
| How do I navigate disagreement and conflict? | `how-do-i-handle-conflict` | Interpersonal orientation |
| How do I communicate and influence others? | `how-do-i-communicate` | Behavioral expression |
| How do I tend to behave in groups? | `how-do-i-act-in-groups` | Behavioral expression |

## Context (Around · Contextual)
*Added November 29, 2026 (proposed by Tim).*

| Aspect (`component`) | Definition | Grid layer |
|---|---|---|
| **State** (`state`) | Temporary conditions that influence a person's functioning, such as mood, emotional arousal, stress, energy, and momentary motivation. | State |
| **Context** (`context`) | External circumstances, including relationships, culture, social roles, environmental demands, incentives, and life circumstances. | State, Trait or Narrative, by fact |

| Fundamental question | id | Aspect |
|---|---|---|
| What is happening within me right now? | `what-is-happening-now` | State |
| What circumstances am I responding to? | `what-am-i-responding-to` | Context |
| How does my environment influence my behavior? | `how-does-my-environment-shape-me` | Context |
| Under what conditions do particular tendencies become more or less pronounced? | `when-do-my-tendencies-shift` | Context |

**State vs. context.** State is the person's temporary condition; context is the surrounding circumstances. For example, a conscientious person may behave in an organized, deliberate manner in a supportive environment but become rigid or perfectionistic under extreme pressure. Neither behavior alone fully defines their personality. The app says this in Context's "About this".

## Course (Through · Developmental), provisional
Course doesn't have agreed aspects yet. Until it does, the dashboard uses the components its guided questions already land on: **Growth direction** (`motivations`: tp-where, tp-direction, tp-pace) and **Growth story** (`identity`: tp-switchback). No fundamental questions yet.

## Every question connects to an aspect
Every guided question names its aspect (`aspect`) and, in Core, Circle and Context, the fundamental question it helps answer (`leadsTo`), which must belong to that aspect. Tests enforce this (`src/content/aspects.test.ts`). Each fundamental question has at least one guided question leading to it.

## Where each source lands
| Source | Aspect | Fundamental question |
|---|---|---|
| Big Five / HEXACO: conscientiousness, neuroticism (emotional stability), openness / intellect-imagination, emotionality | Dispositions | What am I generally like? |
| Big Five / HEXACO: extraversion, agreeableness, honesty–humility | Interpersonal orientation | How do I form and maintain relationships? |
| Attachment (anxiety, avoidance, or a style label) | Interpersonal orientation | How do I respond to closeness…? |
| VIA character strengths, CliftonStrengths talent themes | Dispositions | What am I generally like? |
| Enneagram (Tier C, reflection) | Motivations | What drives me? |
| MBTI-style leanings (Tier C, reflection) | Cognition | How do I perceive and interpret the world? |
| DISC (Tier C, reflection) | Behavioral expression | How do I communicate and influence others? |
| Guided questions | Each question names its own (`docs/content/guided-sequences.md`) | |

## In the app
- **During a guided sequence:** each question shows "Helps answer: {fundamental question}".
- **Here's what we heard:** facts are grouped under the fundamental question they help answer, so the person sees where each answer went.
- **Each product tab is a small dashboard:**
  1. **{Product} at a glance:** a dark card with a quote-like portrait, one line per aspect that has something on it. The line comes from what's there, in this order: confirmed facts, then your own guided answers, then imports by evidence tier. Imports are rephrased into a short line ("Centers on understanding…", "Strengths: …"). Tier C lines are italic and marked "reflection"; there are no numbers for Tier C.
  2. **A visual of the aspects:**
     - Core (five aspects): petals around "you"; a petal's size and fill show how much has been explored (0–3 items).
     - Circle, Context and Course (two aspects each): side by side, captioned "how you relate / what others see", "within you, for now / around you", "where you're heading / what has carried you".
  3. **Aspect tiles:** the aspect, explored dots, Tier A/B scores as small 0–100 bars, and the portrait line. Tapping a tile opens its detail: the definition, scores with "positions on a 0–100 scale, not a comparison with others", and each fundamental question with everything that answers it.
  4. **Build your profile:** the guided sequence, then "Here's what we heard".

## Open questions
1. **Course** doesn't have aspects or fundamental questions yet (see above).
2. **Unused components.** `relationship-story`, `situational-signature`, `roles-and-strategies` and `life-context-story` are still in the DNA enum (ids are stable) but no guided question lands on them now: the bc-story answer moved to Interpersonal orientation, and Around's answers moved to State and Context. Stored records are re-placed on load (`src/store/migrate.ts`). Decide whether to remove them from the DNA.
3. **State across dimensions.** State is now Context's aspect. Check-ins (Phase 4) record mood, energy and stress; decide whether they land on Around · State or stay a separate Within · State.
4. **Strengths placement.** VIA and CliftonStrengths are placed under Dispositions ("What am I generally like?"). They could also speak to Values (VIA) or Motivations. Revisit with an expert.
