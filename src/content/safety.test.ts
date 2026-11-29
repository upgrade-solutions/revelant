import { matchesCrisisPhrase } from './safety'

describe('matchesCrisisPhrase', () => {
  it.each([
    'Some days I want to die',
    'I feel SUICIDAL',
    'I don’t want to be here anymore',
    'thinking about self-harm',
  ])('matches %j', (text) => expect(matchesCrisisPhrase(text)).toBe(true))

  it.each(['Killing it at work today', 'overdosed on coffee', 'the end of it all went fine', ''])(
    'does not match %j',
    (text) => expect(matchesCrisisPhrase(text)).toBe(false),
  )
})
