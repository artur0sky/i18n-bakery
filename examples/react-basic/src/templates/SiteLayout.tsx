import type { ReactNode } from 'react'
import { useTranslation } from '@i18n-bakery/react'
import { IconBread, IconBrandGithub } from '@tabler/icons-react'
import { SiteHeader } from '../components/organisms/SiteHeader'
import { APP_VERSION } from '../shared/config/site'

interface SiteLayoutProps {
  children: ReactNode
}

export function SiteLayout({ children }: SiteLayoutProps) {
  const { t } = useTranslation('common')

  return (
    <div className="min-h-screen bg-surface-0 font-sans text-ink-50">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">{children}</main>
      <footer className="mt-20 border-t border-white/7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <IconBread aria-hidden="true" size={18} className="text-amber-400" />
            <span className="text-xs font-semibold text-ink-400">{t('footer.description')}</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-ink-600">
            <a
              href="https://github.com/artur0sky/i18n-bakery"
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-1 transition-colors hover:text-amber-400"
            >
              <IconBrandGithub aria-hidden="true" size={13} />
              {t('footer.github')}
            </a>
            <span aria-hidden="true">·</span>
            <span>{t('footer.version', { version: APP_VERSION })}</span>
            <span aria-hidden="true">·</span>
            <span>{t('footer.mit_license')}</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
