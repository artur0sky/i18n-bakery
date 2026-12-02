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
        className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-2 text-sm font-medium text-amber-400 transition-all hover:bg-amber-500/20"
      >
        {t('errors.go_home')}
      </Link>
    </div>
  )
}
