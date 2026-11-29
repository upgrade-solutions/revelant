import type { ReactNode } from 'react'

export function Card({ children, tone, className = '' }: { children: ReactNode; tone?: string; className?: string }) {
  return (
    <section className={`card ${className}`} style={tone ? { background: tone } : undefined}>
      {children}
    </section>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <p className="empty-title">{title}</p>
      {children && <div className="empty-body">{children}</div>}
    </div>
  )
}
