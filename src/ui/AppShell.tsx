import { Link, Outlet } from 'react-router-dom'
import { Wordmark, Bloom } from './Bloom'
import { SettingsIcon } from './icons'
import { NeedHelpLink } from './SafetyCard'
import { TabBar } from './TabBar'

export function AppShell() {
  return (
    <div className="shell">
      <header className="topbar">
        <Link to="/today" className="brand" aria-label="Revelant, go to Today">
          <Bloom size={24} variant="light" />
          <Wordmark size={18} />
        </Link>
        <div className="row">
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
