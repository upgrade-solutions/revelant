import { render, screen } from '@testing-library/react'
import { Button } from '@dna/ui-library'

// Guards the local reference to @dna/ui-library (see vite.config.ts).
it('resolves @dna/ui-library from its local checkout', () => {
  render(<Button>Hello</Button>)
  expect(screen.getByRole('button', { name: 'Hello' })).toBeInTheDocument()
})
