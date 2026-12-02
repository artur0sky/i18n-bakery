import { useTranslation } from '@i18n-bakery/react'

export function PageLoading() {
  const { t } = useTranslation('common')

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="mx-auto max-w-5xl py-10"
    >
      <span className="sr-only">{t('loading')}</span>
      <div aria-hidden="true" className="animate-pulse space-y-4">
        <div className="h-8 w-2/5 rounded-lg bg-surface-2" />
        <div className="h-4 w-3/5 rounded-lg bg-surface-2" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="h-36 rounded-2xl bg-surface-2" />
          <div className="h-36 rounded-2xl bg-surface-2" />
        </div>
      </div>
    </div>
  )
}
