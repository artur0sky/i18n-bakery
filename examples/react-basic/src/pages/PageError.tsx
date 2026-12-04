import { Link } from 'wouter'
import { useTranslation } from '@i18n-bakery/react'
import { IconAlertTriangle } from '@tabler/icons-react'

export function PageError() {
  const { t } = useTranslation('common')

  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
      <IconAlertTriangle
        aria-hidden="true"
        size={40}
        className="mb-4 text-rose-400"
      />
      <h1 className="mb-2 text-2xl font-bold text-ink-50">{t('errors.unexpected')}</h1>
      <Link
        href="/"
        className="rounded-md border border-white/15 bg-surface-1 px-4 py-2.5 text-sm font-medium text-ink-100 transition-colors hover:border-amber-400/50"
      >
        {t('errors.go_home')}
      </Link>
    </div>
  )
}
