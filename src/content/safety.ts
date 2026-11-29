// docs/content/safety.md. Keyword matching is a blunt tool; see the tester guide.
export const safetyCard = {
  heading: "You don't have to handle this alone",
  body: [
    "If you're thinking about suicide or harming yourself, or you're in crisis, you can call or text **988** (Suicide & Crisis Lifeline, US) any time.",
    "If you're in immediate danger, call **911** or your local emergency number.",
    'Outside the US: **findahelpline.com** lists free, confidential lines by country.',
    'Talking to someone you trust (a friend, family member, doctor or counselor) can help too.',
  ],
  actions: [
    { label: 'Call 988', href: 'tel:988' },
    { label: 'Text 988', href: 'sms:988' },
    { label: 'Find a helpline', href: 'https://findahelpline.com' },
  ],
} as const

export const crisisPhrases = [
  'suicide',
  'suicidal',
  'kill myself',
  'end my life',
  'end it all',
  'want to die',
  'better off dead',
  "don't want to be here",
  'no reason to live',
  'hurt myself',
  'harm myself',
  'self-harm',
  'self harm',
  'cutting myself',
  'overdose',
] as const

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const pattern = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:${crisisPhrases.map((p) => escape(p).replace(/'/g, "['’]")).join('|')})(?![\\p{L}\\p{N}])`,
  'iu',
)

/** Case-insensitive whole-word or phrase match. Never store the result. */
export function matchesCrisisPhrase(text: string): boolean {
  return pattern.test(text)
}
