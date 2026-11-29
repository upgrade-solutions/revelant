# Safety content (prototype)

Revelant is self-understanding and coaching, not therapy. The prototype has no AI conversation, but people write free text (check-in notes, rest stops, repair plans), so it carries the **safety response** from Meta-Model v2 §7: respond with care, give crisis resources, point to human help.

## Always available
- In Settings and in the app menu: **"Need help now?"** opens the safety card.
- In the onboarding notice: "Revelant isn't a crisis service. If you're in danger or thinking about harming yourself, you'll find help under 'Need help now?'"

## The safety card
**Heading:** You don't have to handle this alone

**Body:**
- If you're thinking about suicide or harming yourself, or you're in crisis, you can call or text **988** (Suicide & Crisis Lifeline, US) any time.
- If you're in immediate danger, call **911** or your local emergency number.
- Outside the US: **findahelpline.com** lists free, confidential lines by country.
- Talking to someone you trust (a friend, family member, doctor or counselor) can help too.

**Buttons:** "Call 988" (`tel:988`), "Text 988" (`sms:988`), "Find a helpline" (https://findahelpline.com), "Back".

Before shipping beyond friends-and-family testing, confirm these resources and links are current (open question 10 in Meta-Model v2).

## When to show it automatically
After saving free text, if it matches any phrase below (case-insensitive, whole-word or phrase match), show the safety card once for that entry.
- Save the entry regardless.
- Don't store that a match happened.
- Don't change the rest of the app's behavior.
- Don't add a warning tone.

Phrases (starter list; review with an expert):
`suicide`, `suicidal`, `kill myself`, `end my life`, `end it all`, `want to die`, `better off dead`, `don't want to be here`, `no reason to live`, `hurt myself`, `harm myself`, `self-harm`, `self harm`, `cutting myself`, `overdose`.

Keyword matching is a blunt tool: it will miss things and catch things it shouldn't. That's acceptable for a prototype only because the card is gentle and nothing else changes. Note this in the tester guide.

## Wording rules (whole app)
- Never "therapy", "treatment", "diagnosis", "disorder", "symptoms" for what Revelant does.
- Never label the user or people they describe ("narcissist", "toxic", "borderline", and so on).
- Own path is exploration, not a warning. Name a risk once, honestly, without moralizing.
- Under 18: the app asks for 18+ confirmation and does nothing else until it's given.
