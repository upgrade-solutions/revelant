import { Link, Outlet } from 'react-router-dom'
import { Wordmark, Bloom } from './Bloom'
import { SettingsIcon } from './icons'
import { NeedHelpLink } from './SafetyCard'
import { TabBar } from './TabBar'
import { useProfile } from '../store/useProfile'

export function AppShell() {
  const profile = useProfile()
  return (
    <div className="shell">
      <header className="topbar">
        <Link to="/today" className="brand" aria-label="Revelant, go to Today">
          <Bloom size={24} variant="light" />
          <Wordmark size={18} />
        </Link>
        <div className="row">
          {profile?.values.isSample && (
            <Link to="/settings" className="badge badge-sample" title="Sample person. Leave or switch in Settings.">
              Sample · {profile.values.displayName}
            </Link>
          )}
          <NeedHelpLink />
          <Link to="/settings" className="icon-button" aria-label="Settings">
            <SettingsIcon />
          </Link>
        </div>
      </header>
      <div className="shell-body">
        <Outlet />
      </div>
      <TabBar />
    </div>
  )
}
