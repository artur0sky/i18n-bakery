import { AppRouter } from './AppRouter'
import { AppProviders } from './providers/AppProviders'
import { SiteLayout } from '../templates/SiteLayout'

export function App() {
  return (
    <AppProviders>
      <SiteLayout>
        <AppRouter />
      </SiteLayout>
    </AppProviders>
  )
}
