# Guided sequences: inline questions that build the profile

Short sequences of questions, asked **inline**, one at a time, inside the app. Each answer adds to the person's personal intelligence profile. They complement the Mini-IPIP: the questionnaire measures Big Five traits, and these sequences fill the other cells of the grid (values, needs, relationship patterns, season, story).

**What these are and aren't:** the questions are original reflection prompts written for Revelant, loosely informed by established ideas (Schwartz's basic values, Self-Determination Theory's three needs, DIAMONDS situation characteristics, narrative identity). They are **not validated measures**:
- Their facts carry **no evidence tier** (the DNA policy `guided-facts-carry-no-tier` enforces this).
- They are framed as self-description ("You said…", "You'd call…"), never as measurement.
- They never use items from proprietary tests.

## How they appear in the app
1. **In each product tab:** a "Build your profile" card opens that dimension's sequence as a short thread. The question appears as a card, the answer as chips, a slider or a text box, then the next question slides in. Progress shows as "3 of 5". Every question has **Skip**, and the whole sequence has **Stop for now**.
2. **On Today:** a "One question" card shows the next unanswered question from any sequence. Answering it starts or continues that sequence's session in place.
3. **When a sequence is finished:** the guide derives facts with the templates below and shows them as "Here's what we heard". Each fact has **This fits** (`confirm-fact`) and **Not quite** (`remove-fact`).

**DNA flow:**
1. `start-guided-session` (sequence, dimension)
2. `answer-question` for each question (choices / rating / text / skipped)
3. `complete-guided-session`
4. `add-fact`, once per template that has the answers it needs
5. `finish-facts`

A sequence can be run again later; a new session supersedes the older facts. Show the newest and keep the older ones in history.

**Safety:** run every free-text answer through the crisis-phrase check in `safety.md`.

## Answer types
`single` (one choice) · `multi:N` (up to N choices) · `scale` (1–5 with end labels) · `text` (short, 140 characters max)

Facts use `source: guided`, `framework: "Revelant guided reflection"`, and no `tier`. Confidence is `medium` for direct choices and `low` for derived summaries.

---

## Sequence `within-what-matters` (Within · Core)
| id | Question | Type | Options (id: label) |
|---|---|---|---|
| wm-values | Which of these matter most to you right now? | multi:3 | self-direction: Choosing my own path · stimulation: New experiences and challenge · enjoyment: Enjoying life · achievement: Being good at what I do · influence: Having influence and resources · security: Safety and stability · harmony: Getting along and meeting expectations · tradition: Honoring my traditions or faith · care: Caring for the people close to me · fairness: Fairness and caring for the wider world |
| wm-autonomy | Lately, how free do you feel to make your own choices? | scale | 1 Not at all … 5 Completely |
| wm-competence | Lately, how capable do you feel at the things you do? | scale | 1 Not at all … 5 Completely |
| wm-relatedness | Lately, how connected do you feel to people who matter to you? | scale | 1 Not at all … 5 Completely |
| wm-energy | After a long day, what gives you energy back? | single | alone: Time on my own · people: Time with people · hands: Making or fixing something · learning: Learning something · moving: Moving my body · resting: Just resting |
| wm-chapter | If this season of your life were a book chapter, what would you call it? | text | |

| Fact template | Needs | Placement (dimension / layer / component) |
|---|---|---|
| "What matters most to you right now: {values as a list}." | wm-values | within / adaptation / motivations-values-cognition |
| If any need is rated 2 or lower: "Lately, feeling {free to choose / capable / connected} is the need that feels least met." Otherwise: "Your needs for choice, capability and connection feel fairly well met lately." | wm-autonomy, wm-competence, wm-relatedness | within / state / state |
| "After a long day, {answer, lowercased} gives you energy back." | wm-energy | within / adaptation / motivations-values-cognition |
| "You'd call this chapter of your life "{text}"." | wm-chapter | within / narrative / identity |

## Sequence `between-how-i-connect` (Between · Circle)
| id | Question | Type | Options |
|---|---|---|---|
| bc-closeness | When someone starts getting close to you, you usually… | single | lean-in: Lean in · need-space: Like it, but need some space too · hold-back: Hold back until I'm sure · depends: It depends a lot on the person |
| bc-conflict | In a disagreement, your first move is usually to… | single | talk-now: Talk it through right away · pause: Take time before talking · smooth: Smooth it over · stand: Stand my ground · quiet: Go quiet |
| bc-repair | After a conflict, how easy is it for you to repair things? | scale | 1 Very hard … 5 Very easy |
| bc-cared-for | You feel most cared for when someone… | multi:2 | time: Makes time for me · words: Tells me what they appreciate · help: Helps with something practical · listens: Listens without trying to fix it · remembers: Remembers the small things |
| bc-story | Finish the sentence: "With people, I'm the one who…" | text | |

| Fact template | Needs | Placement |
|---|---|---|
| "When someone gets close, you tend to {answer, lowercased}." | bc-closeness | between / adaptation / interpersonal-orientation |
| "In a disagreement, your first move is to {answer, lowercased}." Rated 2 or lower on bc-repair, add: "Repair afterward can feel hard, which makes it a well-worn place to grow." Rated 4 or higher, add: "Repair comes fairly easily to you." | bc-conflict, bc-repair | between / adaptation / interpersonal-orientation |
| "You feel most cared for when someone {answers joined with "or"}." | bc-cared-for | between / adaptation / interpersonal-orientation |
| "With people, you're the one who {text}." | bc-story | between / narrative / relationship-story |

**Hand-off:** after bc-conflict, offer "Turn this into a repair plan" (pre-fills `draft-repair-plan`).

## Sequence `around-your-season` (Around · Context)
| id | Question | Type | Options |
|---|---|---|---|
| as-season | Which best describes your season right now? | single | building: Building something · steady: Steady · stretched: Stretched thin · starting-over: Starting over · recovering: Recovering · exploring: Exploring |
| as-best | You tend to be at your best when there's… | multi:2 | duty: Clear work to do · intellect: Ideas to dig into · adversity: A challenge to overcome · positivity: Warmth and good news · sociality: People around · solitude: Quiet time on my own |
| as-hard | Situations that bring out your hardest side usually have… | multi:2 | duty: Too many demands · negativity: Tension or criticism · deception: Hidden agendas · adversity: Things going wrong · sociality: Too many people · solitude: Too much time alone |
| as-rest | How rested do you feel this season? | scale | 1 Running on empty … 5 Well rested |
| as-story | What has life been asking of you lately? | text | |

| Fact template | Needs | Placement |
|---|---|---|
| "You'd describe this season as {answer, lowercased}." | as-season | around / state / state |
| "You tend to do your best when there's {a} and {b}, and find it harder when there's {c} and {d}." | as-best, as-hard | around / trait / situational-signature |
| "You feel {running on empty / low on rest / somewhat rested / fairly rested / well rested} this season." | as-rest | around / state / state |
| "Lately, life has been asking you to {text}." | as-story | around / narrative / life-context-story |

**Hand-offs:**
- **Rest bar in Your season:** this sequence can supply the Rest bar (design decision D2, option c).
- **Comparison with check-ins:** once enough check-ins exist, compare as-best and as-hard with the computed signature. Agreement raises confidence; a mismatch is shown as "worth exploring".

## Sequence `through-your-path` (Through · Course)
| id | Question | Type | Options |
|---|---|---|---|
| tp-where | Where would you most like to grow right now? | single | within: Understanding myself · between: How I relate to people · around: How I handle my circumstances |
| tp-direction | Is that more about… | single | inward: Reading what comes at me more clearly · outward: Responding in ways that land the way I mean |
| tp-switchback | Think of a hard stretch you came through. What helped you get through it? | text | |
| tp-pace | What pace of growth suits you? | single | steady: Slow and steady · bursts: Short bursts · flexible: When life allows |

| Fact template | Needs | Placement |
|---|---|---|
| "You'd most like to grow in {Within: understanding yourself / Between: how you relate to people / Around: how you handle your circumstances}, especially {reading what comes at you / how you respond}." | tp-where, tp-direction | through / adaptation / motivations-values-cognition |
| "When things got hard before, {text} helped you through." | tp-switchback | through / narrative / identity |
| "A {slow and steady / short-burst / flexible} pace suits your growth." | tp-pace | through / adaptation / motivations-values-cognition |

**Hand-off:** after tp-direction, offer "Draft a summit" with dimension and direction pre-filled, and well-worn suggestions from `model-notes.md` §Through.

---

## Writing more questions
- Original wording only.
- Plain language, one idea per question.
- Options cover the range without a "right" answer.
- Every question needs a placement on the grid and at least one fact template.
- No question asks about health, diagnoses, trauma or other sensitive personal history.
