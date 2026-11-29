// The Bloom mark. Uses the SVGs from docs/design/logo (copied to src/assets/logo); never redrawn.
// Only the variants the app shows are copied in; the full set stays in docs/design/logo.
import light from '../assets/logo/bloom-light.svg'
import core from '../assets/logo/bloom-core.svg'
import circle from '../assets/logo/bloom-circle.svg'
import context from '../assets/logo/bloom-context.svg'
import course from '../assets/logo/bloom-course.svg'

const sources = { light, core, circle, context, course } as const

type Props = {
  size?: number
  /** The full-color mark, or one product's petal highlighted. */
  variant?: keyof typeof sources
  /** Empty for decorative use. */
  label?: string
}

export function Bloom({ size = 32, variant = 'light', label = '' }: Props) {
  return (
    <img
      src={sources[variant]}
      width={size}
      height={size}
      alt={label}
      aria-hidden={label ? undefined : true}
      draggable={false}
    />
  )
}

export function Wordmark({ size = 22 }: { size?: number }) {
  return (
    <span style={{ fontFamily: 'var(--font-brand)', fontWeight: 500, letterSpacing: '-0.04em', fontSize: size }}>
      revelant
    </span>
  )
}
