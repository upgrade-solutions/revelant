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
- **Core and Circle tabs:** a **Your questions** card lists the five fundamental questions. Under each one:
  - its aspect, with the definition behind a disclosure
  - everything that helps answer it, from every source, side by side with badges
  - when it's still empty, how many guided questions will help

## Open questions
1. **Context and Course** don't have aspects or fundamental questions yet. Their facts keep their components (`situational-signature`, `roles-and-strategies`, `life-context-story`, `state`; Course uses `motivations` and `identity`) and no `fundamentalQuestion`.
2. **Relationship story.** The proposed Circle aspects don't include a narrative aspect. `relationship-story` is kept for the Between narrative layer (the bc-story answer, which helps answer "How do I form and maintain relationships?"). Decide whether it stays, folds into Core's Identity, or goes.
3. **State.** Core's aspects don't list a "now" aspect. `state` stays as the State layer in every dimension, fed by check-ins (Phase 4).
4. **Strengths placement.** VIA and CliftonStrengths are placed under Dispositions ("What am I generally like?"). They could also speak to Values (VIA) or Motivations. Revisit with an expert.
