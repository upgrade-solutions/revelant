# Guided sequences: inline questions that build the profile

Short sequences of questions, asked **inline**, one at a time, inside the app. Each answer adds to the person's personal intelligence profile. They complement the Mini-IPIP: the questionnaire measures Big Five traits, and these sequences fill the other cells of the grid (values, needs, relationship patterns, season, story).

**What these are and aren't:** the questions are original reflection prompts written for Revelant, loosely informed by established ideas (Schwartz's basic values, Self-Determination Theory's three needs, DIAMONDS situation characteristics, narrative identity). They are **not validated measures**:
- Their facts carry **no evidence tier** (the DNA policy `guided-facts-carry-no-tier` enforces this).
- They are framed as self-description ("You said…", "You'd call…"), never as measurement.
- They never use items from proprietary tests.

## How they appear in the app
1. **In each product tab:** a "Build your profile" card opens that dimension's sequence as a short thread. The question appears as a card, the answer as chips, a slider or a text box, then the next question slides in. Progress shows as "3 of 5". Every question has **Skip**, and the whole sequence has **Stop for now**.
2. **On Today:** a "One question" card shows the next unanswered question from any sequence. Answering it starts or continues that sequence's session in place.
3. **When a sequence is finished:** the guide derives facts with the templates below and shows them as "Here's what we heard", grouped under the fundamental question each one helps answer. Each fact has **This fits** (`confirm-fact`) and **Not quite** (`remove-fact`).
4. **Where the answers lead:** each question shows "Helps answer: {fundamental question}" while it's asked. The Core and Circle tabs show a **Your questions** card: each fundamental question with everything that helps answer it, from every source (`docs/content/aspects.md`).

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
Every question leads to one of Core's fundamental questions (`docs/content/aspects.md`).

| id | Question | Type | Helps answer | Options (id: label) |
|---|---|---|---|---|
| wm-values | Which of these matter most to you right now? | multi:3 | What matters to me? | self-direction: Choosing my own path · stimulation: New experiences and challenge · enjoyment: Enjoying life · achievement: Being good at what I do · influence: Having influence and resources · security: Safety and stability · harmony: Getting along and meeting expectations · tradition: Honoring my traditions or faith · care: Caring for the people close to me · fairness: Fairness and caring for the wider world |
| wm-autonomy | Lately, how free do you feel to make your own choices? | scale | What drives me? | 1 Not at all … 5 Completely |
| wm-competence | Lately, how capable do you feel at the things you do? | scale | What drives me? | 1 Not at all … 5 Completely |
| wm-relatedness | Lately, how connected do you feel to people who matter to you? | scale | What drives me? | 1 Not at all … 5 Completely |
| wm-energy | After a long day, what gives you energy back? | single | What am I generally like? | alone: Time on my own · people: Time with people · hands: Making or fixing something · learning: Learning something · moving: Moving my body · resting: Just resting |
| wm-decide | When you have an important decision to make, what do you lean on most? | single | How do I perceive and interpret the world? | evidence: The facts and evidence · gut: My gut feeling · people: How it affects the people involved · principles: What fits my principles · experience: What has worked before |
| wm-chapter | If this season of your life were a book chapter, what would you call it? | text | Who do I believe I am? | |

| Fact template | Needs | Placement (dimension / layer / aspect) | Fundamental question |
|---|---|---|---|
| "What matters most to you right now: {values as a list}." | wm-values | within / adaptation / values | what-matters-to-me |
| If any need is rated 2 or lower: "Lately, feeling {free to choose / capable / connected} is the need that feels least met." Otherwise: "Your needs for choice, capability and connection feel fairly well met lately." | wm-autonomy, wm-competence, wm-relatedness | within / adaptation / motivations | what-drives-me |
| "After a long day, {answer, lowercased} gives you energy back." | wm-energy | within / trait / dispositions | what-am-i-like |
| "For important decisions, you lean most on {answer, lowercased}." | wm-decide | within / adaptation / cognition | how-do-i-see-the-world |
| "You'd call this chapter of your life "{text}"." | wm-chapter | within / narrative / identity | who-am-i |

## Sequence `between-how-i-connect` (Between · Circle)
Every question leads to one of Circle's fundamental questions (`docs/content/aspects.md`).

| id | Question | Type | Helps answer | Options |
|---|---|---|---|---|
| bc-closeness | When someone starts getting close to you, you usually… | single | How do I respond to closeness, dependence, and vulnerability? | lean-in: Lean in · need-space: Like it, but need some space too · hold-back: Hold back until I'm sure · depends: It depends a lot on the person |
| bc-conflict | In a disagreement, your first move is usually to… | single | How do I navigate disagreement and conflict? | talk-now: Talk it through right away · pause: Take time before talking · smooth: Smooth it over · stand: Stand my ground · quiet: Go quiet |
| bc-repair | After a conflict, how easy is it for you to repair things? | scale | How do I navigate disagreement and conflict? | 1 Very hard … 5 Very easy |
| bc-cared-for | You feel most cared for when someone… | multi:2 | How do I form and maintain relationships? | time: Makes time for me · words: Tells me what they appreciate · help: Helps with something practical · listens: Listens without trying to fix it · remembers: Remembers the small things |
| bc-influence | When you want to bring someone around to your view, you usually… | single | How do I communicate and influence others? | reasons: Lay out my reasons · story: Tell a story or an example · feelings: Say how I feel about it · questions: Ask questions until we get there · example: Show them by doing it · space: Give them space to decide |
| bc-group | In a group, you often find yourself… | multi:2 | How do I tend to behave in groups? | leading: Taking the lead · connecting: Connecting people · doing: Getting things done · questioning: Questioning the plan · peace: Keeping the peace · watching: Watching before joining in |
| bc-story | Finish the sentence: "With people, I'm the one who…" | text | How do I form and maintain relationships? | |

| Fact template | Needs | Placement (dimension / layer / aspect) | Fundamental question |
|---|---|---|---|
| "When someone gets close, you tend to {answer, lowercased}." ("It depends" reads "find it depends a lot on the person".) | bc-closeness | between / adaptation / interpersonal-orientation | how-do-i-handle-closeness |
| "In a disagreement, your first move is to {answer, lowercased}." Rated 2 or lower on bc-repair, add: "Repair afterward can feel hard, which makes it a well-worn place to grow." Rated 4 or higher, add: "Repair comes fairly easily to you." | bc-conflict, bc-repair | between / adaptation / interpersonal-orientation | how-do-i-handle-conflict |
| "You feel most cared for when someone {answers joined with "or"}." | bc-cared-for | between / adaptation / interpersonal-orientation | how-do-i-relate |
| "When you want to bring someone around, you tend to {answer, lowercased}." | bc-influence | between / adaptation / behavioral-expression | how-do-i-communicate |
| "In a group, you often find yourself {answers as a list}." | bc-group | between / adaptation / behavioral-expression | how-do-i-act-in-groups |
| "With people, you're the one who {text}." | bc-story | between / narrative / interpersonal-orientation | how-do-i-relate |

First-person option labels become second person in facts ("my" → "your", "me" → "you", "I'm" → "you're").

**Hand-off:** after bc-conflict, offer "Turn this into a repair plan" (pre-fills `draft-repair-plan`).

## Sequence `around-your-season` (Around · Context)
Every question leads to one of Context's fundamental questions (`docs/content/aspects.md`).

| id | Question | Type | Aspect · helps answer | Options |
|---|---|---|---|---|
| as-season | Which best describes your season right now? | single | Context · What circumstances am I responding to? | building: Building something · steady: Steady · stretched: Stretched thin · starting-over: Starting over · recovering: Recovering · exploring: Exploring |
| as-best | You tend to be at your best when there's… | multi:2 | Context · Under what conditions do particular tendencies become more or less pronounced? | duty: Clear work to do · intellect: Ideas to dig into · adversity: A challenge to overcome · positivity: Warmth and good news · sociality: People around · solitude: Quiet time on my own |
| as-hard | Situations that bring out your hardest side usually have… | multi:2 | Context · Under what conditions…? | duty: Too many demands · negativity: Tension or criticism · deception: Hidden agendas · adversity: Things going wrong · sociality: Too many people · solitude: Too much time alone |
| as-rest | How rested do you feel this season? | scale | State · What is happening within me right now? | 1 Running on empty … 5 Well rested |
| as-pressure | When the pressure around you gets heavy, you tend to become more… | single | Context · How does my environment influence my behavior? | focused: Focused and decisive · rigid: Rigid or perfectionistic · scattered: Scattered · withdrawn: Withdrawn · short: Short with people · steady: About the same as usual |
| as-story | What has life been asking of you lately? | text | Context · What circumstances am I responding to? | |

| Fact template | Needs | Placement (dimension / layer / aspect) | Fundamental question |
|---|---|---|---|
| "You'd describe this season as {answer, lowercased}." | as-season | around / state / context | what-am-i-responding-to |
| "You tend to do your best when there's {a} and {b}, and find it harder when there's {c} and {d}." With only one side answered: "You tend to do your best when there's {a}." or "You tend to find it harder when there's {c}." | as-best and/or as-hard | around / trait / context | when-do-my-tendencies-shift |
| "You feel {running on empty / low on rest / somewhat rested / fairly rested / well rested} this season." | as-rest | around / state / state | what-is-happening-now |
| "When the pressure around you gets heavy, you tend to become more {answer, lowercased}." ("About the same as usual" reads "you tend to stay about the same as usual".) | as-pressure | around / trait / context | how-does-my-environment-shape-me |
| "Lately, life has been asking you to {text}." | as-story | around / narrative / context | what-am-i-responding-to |

**Hand-offs:**
- **Rest bar in Your season:** this sequence can supply the Rest bar (design decision D2, option c).
- **Comparison with check-ins:** once enough check-ins exist, compare as-best and as-hard with the computed signature. Agreement raises confidence; a mismatch is shown as "worth exploring".

## Sequence `through-your-path` (Through · Course)
Course's aspects are provisional: tp-where, tp-direction and tp-pace land on Growth direction (`motivations`); tp-switchback lands on Growth story (`identity`).
| id | Question | Type | Options |
|---|---|---|---|
| tp-where | Where would you most like to grow right now? | single | within: Understanding myself · between: How I relate to people · around: How I handle my circumstances |
| tp-direction | Is that more about… | single | inward: Reading what comes at me more clearly · outward: Responding in ways that land the way I mean |
| tp-switchback | Think of a hard stretch you came through. What helped you get through it? | text | |
| tp-pace | What pace of growth suits you? | single | steady: Slow and steady · bursts: Short bursts · flexible: When life allows |

| Fact template | Needs | Placement |
|---|---|---|
| "You'd most like to grow in {Within: understanding yourself / Between: how you relate to people / Around: how you handle your circumstances}, especially {reading what comes at you / how you respond}." | tp-where, tp-direction | through / adaptation / motivations |
| "When things got hard before, {text} helped you through." | tp-switchback | through / narrative / identity |
| "A {slow and steady / short-burst / flexible} pace suits your growth." | tp-pace | through / adaptation / motivations |

**Hand-off:** after tp-direction, offer "Draft a summit" with dimension and direction pre-filled, and well-worn suggestions from `model-notes.md` §Through.

---

## Writing more questions
- Original wording only.
- Plain language, one idea per question.
- Options cover the range without a "right" answer.
- Every question needs a placement on the grid, at least one fact template, and (in Core and Circle) the fundamental question it helps answer.
- No question asks about health, diagnoses, trauma or other sensitive personal history.
