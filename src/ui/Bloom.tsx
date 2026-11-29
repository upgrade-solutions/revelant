// The Bloom mark. Uses the SVGs from docs/design/logo (copied to src/assets/logo); never redrawn.
import light from '../assets/logo/bloom-light.svg'
import dark from '../assets/logo/bloom-dark.svg'
import mono16 from '../assets/logo/bloom-mono-16.svg'
import mono32 from '../assets/logo/bloom-mono-32.svg'
import core from '../assets/logo/bloom-core.svg'
import circle from '../assets/logo/bloom-circle.svg'
import context from '../assets/logo/bloom-context.svg'
import course from '../assets/logo/bloom-course.svg'

const sources = {
  light,
  dark,
  'mono-16': mono16,
  'mono-32': mono32,
  core,
  circle,
  context,
  course,
} as const

export type BloomVariant = keyof typeof sources

type Props = {
  size?: number
  /** Defaults to light; below 32px the one-color version is used, per the brand spec. */
  variant?: BloomVariant
  /** Empty for decorative use. */
  label?: string
  className?: string
}

export function Bloom({ size = 32, variant, label = '', className }: Props) {
  const v: BloomVariant = variant ?? (size < 24 ? 'mono-16' : size < 32 ? 'mono-32' : 'light')
  return (
    <img
      src={sources[v]}
      width={size}
      height={size}
      alt={label}
      aria-hidden={label ? undefined : true}
      className={className}
      draggable={false}
    />
  )
}

export function Wordmark({ size = 22 }: { size?: number }) {
  return (
    <span
      style={{ fontFamily: 'var(--font-brand)', fontWeight: 500, letterSpacing: '-0.04em', fontSize: size }}
    >
      revelant
    </span>
  )
}
