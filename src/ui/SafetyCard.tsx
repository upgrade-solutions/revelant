import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { safetyCard } from '../content/safety'
import { HelpIcon } from './icons'

function withBold(text: string): ReactNode[] {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))
}

const SafetyContext = createContext<() => void>(() => {})

/** Opens the safety card from anywhere ("Need help now?", or a crisis phrase in free text). */
export const useShowSafetyCard = () => useContext(SafetyContext)

export function SafetyProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const show = useCallback(() => setOpen(true), [])
  return (
    <SafetyContext.Provider value={show}>
      {children}
      <SafetyDialog open={open} onClose={() => setOpen(false)} />
    </SafetyContext.Provider>
  )
}

function SafetyDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal?.()
    if (!open && d.open) d.close?.()
  }, [open])
  return (
    <dialog ref={ref} className="sheet" aria-labelledby="safety-heading" onClose={onClose}>
      <h2 id="safety-heading">{safetyCard.heading}</h2>
      <ul className="safety-list">
        {safetyCard.body.map((line) => (
          <li key={line}>{withBold(line)}</li>
        ))}
      </ul>
      <div className="safety-actions">
        {safetyCard.actions.map((a) => (
          <a
            key={a.href}
            className="button button-secondary"
            href={a.href}
            {...(a.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
          >
            {a.label}
          </a>
        ))}
      </div>
      <button type="button" className="button button-ghost" onClick={onClose}>
        Back
      </button>
    </dialog>
  )
}

/**
 * Opens the safety card. Shows a help icon by default (labeled "Need help now?"
 * for screen readers and on hover); pass `withText` for a full labeled button.
 */
export function NeedHelpLink({ className, withText = false }: { className?: string; withText?: boolean }) {
  const show = useShowSafetyCard()
  if (withText) {
    return (
      <button type="button" className={className ?? 'link-quiet'} onClick={show}>
        Need help now?
      </button>
    )
  }
  return (
    <button
      type="button"
      className={className ?? 'icon-button'}
      onClick={show}
      aria-label="Need help now?"
      title="Need help now?"
    >
      <HelpIcon />
    </button>
  )
}
