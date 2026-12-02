import type { ReactNode } from 'react'
import { I18nProvider } from '@i18n-bakery/react'
import { i18nConfig } from '../../shared/config/i18n'

interface AppProvidersProps {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return <I18nProvider config={i18nConfig}>{children}</I18nProvider>
}
