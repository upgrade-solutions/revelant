import type { CSSProperties } from 'react'
import { NavLink } from 'react-router-dom'
import { Bloom } from './Bloom'
import { CircleIcon, ContextIcon, CoreIcon, CourseIcon } from './icons'

const tabs = [
  { to: '/today', label: 'Today', icon: <Bloom size={24} variant="light" /> },
  { to: '/core', label: 'Core', icon: <CoreIcon />, color: 'var(--core-ink)' },
  { to: '/circle', label: 'Circle', icon: <CircleIcon />, color: 'var(--circle-ink)' },
  { to: '/context', label: 'Context', icon: <ContextIcon />, color: 'var(--context-ink)' },
  { to: '/course', label: 'Course', icon: <CourseIcon />, color: 'var(--course-ink)' },
]

export function TabBar() {
  return (
    <nav className="tabbar" aria-label="Main">
      {tabs.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          className="tab"
          style={t.color ? ({ '--tab-active': t.color } as CSSProperties) : undefined}
        >
          {t.icon}
          <span>{t.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
