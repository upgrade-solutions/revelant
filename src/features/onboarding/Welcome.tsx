import { Link } from 'react-router-dom'
import { Bloom, Wordmark } from '../../ui/Bloom'
import { NeedHelpLink } from '../../ui/SafetyCard'

export function Welcome() {
  return (
    <main className="screen screen-center welcome">
      <Bloom size={120} label="Revelant Bloom" />
      <div className="stack-xs">
        <Wordmark size={34} />
        <p className="eyebrow">Personal Intelligence</p>
      </div>
      <div className="stack-sm full">
        <Link className="button button-primary" to="/getting-started">
          Start fresh
        </Link>
        <Link className="button button-secondary" to="/people">
          Explore a sample person
        </Link>
      </div>
      <NeedHelpLink />
    </main>
  )
}
