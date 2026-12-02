import { lazy, Suspense } from 'react'
import { Route, Switch, useLocation } from 'wouter'
import { PageError } from '../pages/PageError'
import { HomePage } from '../pages/home/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { ErrorBoundary } from '../shared/ui/ErrorBoundary'
import { PageLoading } from '../shared/ui/molecules/PageLoading'

const DocsPage = lazy(() =>
  import('../pages/docs/DocsPage').then((module) => ({ default: module.DocsPage })),
)
const RoadmapPage = lazy(() =>
  import('../pages/roadmap/RoadmapPage').then((module) => ({ default: module.RoadmapPage })),
)
const ShowcasePage = lazy(() =>
  import('../pages/showcase/ShowcasePage').then((module) => ({ default: module.ShowcasePage })),
)
const TrayPage = lazy(() =>
  import('../pages/tray/TrayPage').then((module) => ({ default: module.TrayPage })),
)

export function AppRouter() {
  const [location] = useLocation()

  return (
    <ErrorBoundary key={location} fallback={<PageError />}>
      <Suspense fallback={<PageLoading />}>
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/showcase" component={ShowcasePage} />
          <Route path="/docs" component={DocsPage} />
          <Route path="/roadmap" component={RoadmapPage} />
          <Route path="/tray" component={TrayPage} />
          <Route>
            <NotFoundPage />
          </Route>
        </Switch>
      </Suspense>
    </ErrorBoundary>
  )
}
