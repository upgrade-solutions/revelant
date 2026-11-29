# Importing results from other tests (simulated)

People have often taken other personality tests already. Importing lets them bring those results in so Revelant can **place** each one on the map, **weigh** it by evidence, and **compare** it with what they've told Revelant directly. That's Revelant's integration idea in action.

**In the prototype every import is simulated:**
- Nothing is fetched from another service, and no result is verified.
- Every import and everything derived from it is labeled **Simulated** in the UI, and `isSimulated: true` is stored on the record.
- The person types, pastes or uploads results, or picks a sample file from `import-samples/`.

## Rules
1. **Place, don't merge** (integration rule 1). An imported Big Five score never overwrites a Mini-IPIP score. They sit side by side, and agreement or disagreement is shown.
2. **Tier C never becomes a score.** Enneagram, MBTI-style types and DISC become reflection-only facts. The DNA policy `tier-c-never-scores` refuses a `map-score` with tier C, even if the file has percentages.
3. **Respect each framework's native claim** (rule 2). Enneagram speaks to motives (Motivations); MBTI-style types are read as leanings, not boxes; CliftonStrengths are talent themes, not a full personality.
4. **Never include a proprietary test's questions.** Item-level answers are imported only for **open instruments** (Mini-IPIP in v0) and are re-scored here with the open key. For other tests, import results only.
5. **The person decides:** after mapping, a review screen shows exactly where each piece will land. **Add to my profile** (`accept-import`) or **Discard** (`discard-import`). Discarded imports stop showing everywhere.

## Flow (DNA)
1. **`import-result`** (self): framework, providerName, format (`file | paste | manual | sample`), summary, `isSimulated: true` → an external-result in state `received`.
2. **The guide maps it:**
   - `map-score` for each numeric score from a Tier A or B framework (`source: imported`)
   - `map-fact` for each non-numeric finding (`source: imported`)
   - for item answers from an open instrument: `attach-answers` (origin `imported`), then `answer-item` × n as the guide, then `complete-assessment` as the guide. That assessment then runs through the normal scoring flow (`add-score` × 5, `publish-results`).
3. **`finish-mapping`** → `mapped`. The external-result keeps what was imported for type and strength frameworks: `typeCode`, `wings` and `themes`.
4. **Review screen** → `accept-import` or `discard-import`.

## Entry formats
- **Sample:** one button per file in `import-samples/` ("Try a sample: HEXACO scores", …). Copy these files to `public/samples/` in the app.
- **File:** a JSON file in the `revelant-import/v1` format below. Reject anything else with a friendly message.
- **Paste:** a text box. Try simple patterns:
  - a four-letter type like `INFJ` or `ENFP-T`
  - an Enneagram type like `4w5` or `Type 4`
  - DISC letters like `D`, `S/C` or `Di`
  - lines like `Openness: 72` or `Conscientiousness 3.8`
  - one strength per line

  Show what was recognized and let the person fix it. If nothing is recognized, fall back to Manual.
- **Manual:** a small form for each framework (type picker, five sliders, top-5 list, and so on).

## File format `revelant-import/v1`
```json
{
  "format": "revelant-import/v1",
  "simulated": true,
  "framework": "big-five | hexaco | mbti-style | enneagram | disc | cliftonstrengths | via | attachment | other",
  "provider": "Where it was taken, as the person names it",
  "takenAt": "2026-10-02",
  "summary": "Short human-readable result",
  "scores":  [{ "construct": "openness", "value": 72, "scale": "0-100 | 1-5 | 1-7" }],
  "type":    { "code": "INFJ", "wing": null, "leanings": { "I": 64, "N": 71, "F": 58, "J": 55 } },
  "themes":  ["Curiosity", "Fairness", "Perseverance", "Kindness", "Love of learning"],
  "answers": { "instrument": "mini-ipip", "items": [{ "itemId": "mini-ipip-01", "value": 2 }] },
  "qa":      [{ "question": "Original question text", "answer": "The person's answer" }]
}
```
All blocks except `format`, `framework` and `summary` are optional.

**Score scales convert to 0–100:**
- 1–5 means: `(m − 1) / 4 × 100`
- 1–7 means: `(m − 1) / 6 × 100`
- 0–100: unchanged

Round to whole numbers.

## Mapping by framework
| framework | Tier | What's accepted | Becomes | Placement (dimension / layer / component) | Notes |
|---|---|---|---|---|---|
| big-five | A | 5 domain scores and/or Mini-IPIP item answers | scores (`map-score`), or an imported assessment that is re-scored | as in `mini-ipip.md` (openness placed like intellect-imagination) | Compare with the person's own Mini-IPIP: within 15 points → "These agree"; otherwise → "Worth exploring". |
| hexaco | A | 6 domain scores (honesty-humility, emotionality, extraversion, agreeableness, conscientiousness, openness) | scores | honesty-humility, extraversion, agreeableness → between / trait / interpersonal-orientation, "How do I form and maintain relationships?"; emotionality, conscientiousness, openness → within / trait / dispositions, "What am I generally like?" | HEXACO agreeableness and emotionality are **not** the same constructs as their Big Five namesakes. Show them separately and never average them. |
| attachment | A | anxiety and avoidance scores (usually 1–7), or a style label | 2 scores (`attachment-anxiety`, `attachment-avoidance`), or a fact if only a label | between / adaptation / interpersonal-orientation, "How do I respond to closeness…?" | A label alone gets confidence `low`. Describe as "how you tend to handle closeness", never as a diagnosis. |
| via | B | top character strengths (up to 5) | 1 fact | within / trait / dispositions, "What am I generally like?" | Fills **Signature strengths** on Core › Your mix. |
| cliftonstrengths | B | top themes (up to 5) | 1 fact | within / trait / dispositions, "What am I generally like?" | Label as "talent themes, not a full personality picture". Proprietary: store only the theme names the person enters. |
| enneagram | C | type (1–9), optional wing (or more than one candidate wing, as a list) | 1 fact, reflection only | within / adaptation / motivations, "What drives me?" | Use the one-line motive descriptions below. With candidate wings: "type 8w7 or 8w9". |
| mbti-style | C | four-letter code, optional leanings (%) | 1 fact, reflection only | within / adaptation / cognition, "How do I perceive and interpret the world?" | Describe as leanings ("leans toward introversion"), never as a fixed type. Leanings are shown, never scored. When a Big Five score exists, show "points the same way" or "points a different way" next to it. Don't merge them. |
| disc | C | style letters | 1 fact, reflection only | between / adaptation / behavioral-expression, "How do I communicate and influence others?" | "A workplace style, shaped by the setting you took it in." |
| other | C | `qa` pairs and/or a summary | facts, reflection only (see below) | chosen by the person | See below. |

**Unknown tests (`other` with `qa`):**
- The review screen lists each question and answer pair with "Where does this belong?" chips: Within · Between · Around · Skip.
- For each placed pair, the guide performs `map-fact` with statement "{question} — {answer}", tier C, confidence `low`, layer `adaptation`, and the component that best fits the dimension (within → motivations, between → interpersonal-orientation, around → context).
- This lets testers feel the "place it on the map" step for anything they bring.

## Enneagram motive lines (Tier C, reflection only)
| Type | Line |
|---|---|
| 1 | Centers on doing things right and making them better. |
| 2 | Centers on being close to and needed by others. |
| 3 | Centers on accomplishing and being seen as capable. |
| 4 | Centers on being true to oneself and finding meaning. |
| 5 | Centers on understanding and having enough inner resources. |
| 6 | Centers on security, trust and being prepared. |
| 7 | Centers on possibility, freedom and keeping options open. |
| 8 | Centers on strength, directness and protecting what matters. |
| 9 | Centers on peace, harmony and keeping things steady. |

Fact statement: "Enneagram type {n}{w if any} (imported). In Enneagram language, this type {line, lowercased first letter}. Use this as language for reflection; the evidence behind the Enneagram is limited."

## Review screen copy
- **Header:** "Here's where this lands on your map"
- **Each row:** what it is, then a Within / Between / Around chip, then a tier badge (A, B, or C "reflection"), then any agreement note
- **Footer:** "Simulated import: nothing was checked with {provider}." Buttons: **Add to my profile** and **Discard**
