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
        className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-2 text-sm font-medium text-amber-400 transition-all hover:bg-amber-500/20"
      >
        {t('errors.go_home')}
      </Link>
    </div>
  )
}
