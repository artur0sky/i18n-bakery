import { memo } from 'react'
import { useI18n, useTranslation } from '@i18n-bakery/react'
import { IconBread, IconMinus, IconPlus } from '@tabler/icons-react'
import { usePlaygroundStore } from '../../features/playground/playgroundStore'
import { Button } from '../../shared/ui/atoms/Button'

export const TranslationPreview = memo(function TranslationPreview() {
  const { t } = useTranslation('home')
  const { locale } = useI18n()
  const count = usePlaygroundStore((state) => state.count)
  const increment = usePlaygroundStore((state) => state.increment)
  const decrement = usePlaygroundStore((state) => state.decrement)

  return (
    <section aria-label={t('landing.previewTitle')} className="relative rounded-xl border border-white/10 bg-surface-1 shadow-2xl shadow-black/40">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-2 font-mono text-xs text-ink-300">
          <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
          {t('landing.previewTitle')}
        </div>
        <span className="rounded border border-white/10 px-2 py-1 font-mono text-[10px] text-ink-300">{locale}</span>
      </div>
      <div className="p-5 sm:p-6">
        <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-400">{t('landing.input')}</p>
        <pre className="overflow-x-auto rounded-lg border border-white/5 bg-surface-0 p-4 font-mono text-xs leading-6 text-ink-200"><code><span className="text-amber-400">t</span>{`('landing.loaves', {\n  count: ${count}\n})`}</code></pre>
        <div className="mt-5 flex items-center justify-between gap-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-400">{t('landing.output')}</p>
          <div className="flex items-center gap-1">
            <Button size="sm" variant="ghost" aria-label={t('landing.removeLoaf')} disabled={count === 0} onClick={decrement}><IconMinus aria-hidden="true" size={14} /></Button>
            <span className="w-6 text-center font-mono text-xs text-ink-200">{count}</span>
            <Button size="sm" variant="ghost" aria-label={t('landing.addLoaf')} disabled={count === 12} onClick={increment}><IconPlus aria-hidden="true" size={14} /></Button>
          </div>
        </div>
        <div aria-live="polite" className="mt-2 flex min-h-16 items-center gap-3 rounded-lg border border-amber-400/15 bg-amber-400/5 px-4 py-3">
          <IconBread aria-hidden="true" size={19} className="shrink-0 text-amber-400" />
          <span className="text-sm font-medium text-ink-50">{t('landing.loaves', { count })}</span>
        </div>
        <p className="mt-4 min-h-4 text-xs text-ink-400">{count === 7 ? t('landing.easterEgg') : t('landing.previewHint')}</p>
      </div>
    </section>
  )
})
