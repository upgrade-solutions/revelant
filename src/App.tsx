import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useProfile } from './store/useProfile'
import { AppShell } from './ui/AppShell'
import { SafetyProvider } from './ui/SafetyCard'
import { Welcome } from './features/onboarding/Welcome'
import { GettingStarted } from './features/onboarding/GettingStarted'
import { Today } from './features/today/Today'
import { ProductPage } from './features/ProductPage'
import { Profile } from './features/profile/Profile'
import { Settings } from './features/settings/Settings'
import { ChoosePerson } from './features/people/ChoosePerson'
import { ImportStart } from './features/import/ImportStart'
import { ImportReview } from './features/import/ImportReview'

function AppRoutes() {
  const profile = useProfile()
  const started = profile?.values.status === 'active'

  if (!started) {
    return (
      <Routes>
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/getting-started" element={<GettingStarted />} />
        <Route path="/people" element={<ChoosePerson />} />
        <Route path="*" element={<Navigate to={profile ? '/getting-started' : '/welcome'} replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/today" element={<Today />} />
        <Route path="/core" element={<ProductPage id="core" />} />
        <Route path="/circle" element={<ProductPage id="circle" />} />
        <Route path="/context" element={<ProductPage id="context" />} />
        <Route path="/course" element={<ProductPage id="course" />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/import" element={<ImportStart />} />
        <Route path="/import/:resultId" element={<ImportReview />} />
        <Route path="/people" element={<ChoosePerson />} />
      </Route>
      <Route path="*" element={<Navigate to="/today" replace />} />
    </Routes>
  )
}

export function App() {
  return (
    <HashRouter>
      <SafetyProvider>
        <AppRoutes />
      </SafetyProvider>
    </HashRouter>
  )
}
