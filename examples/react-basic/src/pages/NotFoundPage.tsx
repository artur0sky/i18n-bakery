import { Link } from 'wouter'
import { useTranslation } from '@i18n-bakery/react'
import { IconBread } from '@tabler/icons-react'

export function NotFoundPage() {
  const { t } = useTranslation('common')

  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
      <IconBread aria-hidden="true" size={64} className="mb-4 text-amber-500/30" />
      <h1 className="mb-2 text-3xl font-bold text-ink-50">404</h1>
      <p className="mb-6 text-ink-400">{t('errors.not_found')}</p>
      <Link
        href="/"
        className="rounded-md border border-white/15 bg-surface-1 px-4 py-2.5 text-sm font-medium text-ink-100 transition-colors hover:border-amber-400/50"
      >
        {t('errors.go_home')}
      </Link>
    </div>
  )
}
