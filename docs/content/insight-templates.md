# Insight templates (prototype)

Insights are produced by the `guide` actor with `add-insight` after `publish-results`. There is no AI in the prototype: every insight comes from a template here, so it can be reviewed, tested and traced.

## Rules every template follows
- **Specific enough to be wrong.** Each insight names a behavior the person can check against their life.
- **Strength and cost.** High and low ends both get a strength and a cost or tension. Mid-range gets flexibility plus a "depends on the situation" note.
- **Tied to data.** `sourceNote` = "Mini-IPIP, 4 items · your score: {score} of 100 (position on the scale, not a comparison with others)".
- **Tier and confidence.** Tier A for all Mini-IPIP templates. Confidence `medium` for a single sitting (only 4 items per trait); raise to `high` only when a later sitting agrees within 10 points. Use `low` when the person answered 3 on 3 or more of the trait's 4 items.
- **Direction.** Tag each insight `outward` (how you send signals), `inward` (how you read signals) or `interpretation`.
- **No labels.** Describe tendencies, never types or pathology.

## Bands
Use the display score (emotional stability = 100 − neuroticism): **high ≥ 65**, **low ≤ 35**, **middle** otherwise.

## Templates
| templateId | When | dimension / component / direction | Text |
|---|---|---|---|
| ext-high | extraversion high | between / interpersonal-orientation / outward | You likely bring energy into a room and find it easy to start conversations. The flip side: quieter people may need you to leave more space before they jump in. |
| ext-low | extraversion low | between / interpersonal-orientation / outward | You likely recharge on your own and prefer a few deeper conversations to many quick ones. The flip side: others may read your quiet as distance unless you tell them what's going on. |
| ext-mid | extraversion middle | between / interpersonal-orientation / outward | You can probably turn your social energy up or down depending on the setting. Notice which settings drain you and which fill you up; your check-ins can show this. |
| agr-high | agreeableness high | between / interpersonal-orientation / inward | You likely pick up on how others feel and want things to go well for them. The cost can be saying yes when you mean no; boundaries may be a growth edge. |
| agr-low | agreeableness low | between / interpersonal-orientation / outward | You likely say what you think and don't mind disagreement. That directness is useful, and it can land harder than you intend, so it's worth checking how it lands. |
| agr-mid | agreeableness middle | between / interpersonal-orientation / outward | You probably balance looking after others with standing your ground. Watch which relationships pull you toward one side. |
| con-high | conscientiousness high | within / dispositions / outward | You likely plan ahead and follow through. Under pressure, the same drive can tip into rigidity or perfectionism; flexibility is a well-worn growth path. |
| con-low | conscientiousness low | within / dispositions / outward | You likely stay flexible and adapt as things come. The cost can be loose ends; one small if-then plan (if X, then I will Y) is the best-tested way to build follow-through. |
| con-mid | conscientiousness middle | within / dispositions / outward | You can probably be organized when it matters and relaxed when it doesn't. Notice where things slip; that's where a small plan helps most. |
| emo-high | emotional stability high | within / dispositions / inward | You likely stay steady when things get bumpy and recover quickly. Others may not always see when something does bother you, so naming it can help them. |
| emo-low | emotional stability low | within / dispositions / inward | You likely feel things strongly and notice when something's off. That sensitivity is real information; learning to notice and regulate emotion is a well-worn path that works with it, not against it. |
| emo-mid | emotional stability middle | within / dispositions / inward | Your steadiness probably depends a lot on the season you're in. Check-ins can show which situations lift you and which weigh on you. |
| opn-high | intellect-imagination high | within / dispositions / interpretation | You likely enjoy ideas, imagination and new perspectives. The flip side: you may grow restless with routine that others find comforting. |
| opn-low | intellect-imagination low | within / dispositions / interpretation | You likely prefer the practical and the proven over the abstract. That keeps you grounded; it's worth staying curious when a new idea first feels unnecessary. |
| opn-mid | intellect-imagination middle | within / dispositions / interpretation | You can probably move between big ideas and practical details. Notice which one you reach for under stress. |

## Self vs. others (Circle, mock)
| templateId | When | Text |
|---|---|---|
| seen-gap | difference ≥ 15 | {member} sees you as {higher/lower} in {trait} than you see yourself. Neither view is the "right" one: you know what you meant to send; they know how it landed. *(Simulated)* |
| seen-agree | difference < 15 | You and {member} see your {trait} similarly. Agreement from different points of view makes this more solid. *(Simulated)* |

Everything from the mock rater carries the **Simulated** label in the text and in the UI.
