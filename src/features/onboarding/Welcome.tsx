import { Link } from 'react-router-dom'
import { Bloom, Wordmark } from '../../ui/Bloom'
import { hikingFraming, promise } from '../../content/copy'
import { NeedHelpLink } from '../../ui/SafetyCard'

export function Welcome() {
  return (
    <main className="screen screen-center welcome">
      <Bloom size={120} label="Revelant Bloom" />
      <div className="stack-xs">
        <Wordmark size={34} />
        <p className="eyebrow">Personal Intelligence</p>
      </div>
      <p className="lead">{promise}</p>
      <p className="muted">{hikingFraming}</p>
      <div className="stack-sm full">
        <Link className="button button-primary" to="/getting-started">
          Start fresh
        </Link>
        {/* "Explore a sample person" arrives with the sample data (PLAN Phase 7). */}
      </div>
      <NeedHelpLink />
    </main>
  )
}
