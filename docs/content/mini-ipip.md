# Mini-IPIP (prototype questionnaire)

**Source:** Donnellan, Oswald, Baird & Lucas (2006), *The Mini-IPIP scales: tiny-yet-effective measures of the Big Five factors of personality*, Psychological Assessment 18(2), 192–203. It is a 20-item short form drawn from the International Personality Item Pool (IPIP), which is public domain. Item list checked against the IPIP key page (ipip.ori.org/MiniIPIPKey.htm) and the item table in PMC6064137.

**Licensing note:** IPIP items are public domain. Cite the source in the app's "About this questionnaire" disclosure anyway.

## Instructions (shown before item 1)
> Describe yourself as you generally are now, not as you wish to be in the future. Answer honestly; there are no right or wrong answers, and only you will see this.

## Response scale (1–5)
1 Very inaccurate · 2 Moderately inaccurate · 3 Neither accurate nor inaccurate · 4 Moderately accurate · 5 Very accurate

## Items (present in this order)
| id | Text | Trait | Keyed |
|---|---|---|---|
| mini-ipip-01 | Am the life of the party. | E | + |
| mini-ipip-02 | Sympathize with others' feelings. | A | + |
| mini-ipip-03 | Get chores done right away. | C | + |
| mini-ipip-04 | Have frequent mood swings. | N | + |
| mini-ipip-05 | Have a vivid imagination. | I | + |
| mini-ipip-06 | Don't talk a lot. | E | − |
| mini-ipip-07 | Am not interested in other people's problems. | A | − |
| mini-ipip-08 | Often forget to put things back in their proper place. | C | − |
| mini-ipip-09 | Am relaxed most of the time. | N | − |
| mini-ipip-10 | Am not interested in abstract ideas. | I | − |
| mini-ipip-11 | Talk to a lot of different people at parties. | E | + |
| mini-ipip-12 | Feel others' emotions. | A | + |
| mini-ipip-13 | Like order. | C | + |
| mini-ipip-14 | Get upset easily. | N | + |
| mini-ipip-15 | Have difficulty understanding abstract ideas. | I | − |
| mini-ipip-16 | Keep in the background. | E | − |
| mini-ipip-17 | Am not really interested in others. | A | − |
| mini-ipip-18 | Make a mess of things. | C | − |
| mini-ipip-19 | Seldom feel blue. | N | − |
| mini-ipip-20 | Do not have a good imagination. | I | − |

E = Extraversion, A = Agreeableness, C = Conscientiousness, N = Neuroticism, I = Intellect/Imagination (the Mini-IPIP's name for the Openness factor).

The UI may show the items with "I" in front ("I am the life of the party.") under the heading "I…". Keep the stored item ids and wording unchanged.

## Scoring (`src/domain/scoring.ts`)
1. Use the **latest** `item-response` per `itemId` in the assessment. All 20 must be present to complete; otherwise the Finish button is disabled.
2. Reverse-keyed items: `6 − value`.
3. Trait raw score = sum of its 4 items (4–20).
4. Scale to 0–100: `round((raw − 4) / 16 × 100)`.
5. **Store the native construct** (integration rule 2): `construct` is one of `extraversion`, `agreeableness`, `conscientiousness`, `neuroticism`, `intellect-imagination`; `framework` = `Big Five (Mini-IPIP)`; `tier` = `A`; `source` = `self`.
6. **Display:** show Neuroticism as **Emotional stability = 100 − score**, with an "about this" note that the questionnaire measures the opposite pole. Show Intellect/Imagination as **Openness (imagination and ideas)**.

**No norms:** describe scores as a position on the scale ("toward the high end of this scale"), never as a percentile or a comparison with other people.

## Placement on the grid (what `add-score` records)
| Construct | dimension | layer | component | fundamentalQuestion | Shown in |
|---|---|---|---|---|---|
| extraversion | between | trait | interpersonal-orientation | how-do-i-relate | Core (ranges) + Circle |
| agreeableness | between | trait | interpersonal-orientation | how-do-i-relate | Core (ranges) + Circle |
| conscientiousness | within | trait | dispositions | what-am-i-like | Core |
| neuroticism (shown as emotional stability) | within | trait | dispositions | what-am-i-like | Core |
| intellect-imagination | within | trait | dispositions | what-am-i-like | Core |

This follows Meta-Model v2: Big Five spans Dispositions (Within/Trait) and Interpersonal orientation, broad tendencies (Between/Trait). In Your ranges, tint each trait by its dimension (Within in coral, Between in gold), using the plain labels in `docs/design/README.md`: Outgoing, Warm, Organized, Calm under pressure, Open to new ideas.

## Reliability note for the "About" screen
Four items per trait gives a quick, rough estimate. The original study reported internal consistencies at or above .60 and test–retest correlations similar to the longer parent measure. Say it plainly: "a quick sketch, not a full portrait."
