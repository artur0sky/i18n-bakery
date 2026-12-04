import { Link } from 'wouter'
import { useTranslation } from '@i18n-bakery/react'
import { IconArrowRight, IconBook, IconBrandGithub, IconCode, IconPuzzle, IconWorld } from '@tabler/icons-react'
import { TranslationPreview } from '../../components/organisms/TranslationPreview'
import { InstallCommand } from '../../shared/ui/molecules/InstallCommand'

const features = [
  { id: 'multi_lang', Icon: IconWorld },
  { id: 'zero_deps', Icon: IconCode },
  { id: 'plugin_system', Icon: IconPuzzle },
] as const

export function HomePage() {
  const { t } = useTranslation('home')

  return (
    <div>
      <section className="landing-grid relative overflow-hidden rounded-xl border border-white/8 px-6 py-16 sm:px-10 lg:px-14 lg:py-24">
        <div className="relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="mb-6 inline-flex items-center gap-2 rounded border border-white/10 bg-surface-2 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-300">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
              {t('landing.eyebrow')}
            </p>
            <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-tight text-ink-50 sm:text-5xl xl:text-6xl">
              {t('landing.title')}
            </h1>
            <p className="mt-6 max-w-lg text-sm leading-7 text-ink-300 sm:text-base">{t('landing.description')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/showcase" className="inline-flex items-center gap-2 rounded-md bg-ink-50 px-4 py-2.5 text-sm font-semibold text-surface-0 transition-colors hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
                {t('landing.tryDemo')} <IconArrowRight aria-hidden="true" size={16} />
              </Link>
              <Link href="/docs" className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-surface-1 px-4 py-2.5 text-sm font-medium text-ink-100 transition-colors hover:border-amber-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
                <IconBook aria-hidden="true" size={16} /> {t('landing.readDocs')}
              </Link>
            </div>
          </div>
          <TranslationPreview />
        </div>
      </section>

      <section className="mx-auto max-w-6xl py-16 sm:py-20" aria-labelledby="ingredients-title">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.16em] text-amber-400">{t('landing.ingredients')}</p>
            <h2 id="ingredients-title" className="text-2xl font-semibold tracking-tight text-ink-50 sm:text-3xl">{t('landing.featuresTitle')}</h2>
          </div>
          <Link href="/showcase" className="inline-flex items-center gap-2 text-sm text-ink-300 hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
            {t('landing.explore')} <IconArrowRight aria-hidden="true" size={16} />
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {features.map(({ id, Icon }) => (
            <article key={id} className="rounded-xl border border-white/8 bg-surface-1 p-6">
              <Icon aria-hidden="true" size={21} className="mb-6 text-amber-400" />
              <h3 className="mb-2 text-sm font-semibold text-ink-50">{t(`features.${id}.title`)}</h3>
              <p className="text-sm leading-6 text-ink-300">{t(`landing.features.${id}`)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 rounded-xl border border-white/8 bg-surface-2 p-6 sm:p-10 md:grid-cols-2 md:items-center">
        <div>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.16em] text-amber-400">{t('landing.getStarted')}</p>
          <h2 className="text-2xl font-semibold tracking-tight text-ink-50">{t('landing.installTitle')}</h2>
          <p className="mt-3 text-sm leading-6 text-ink-300">{t('landing.installDescription')}</p>
          <a href="https://github.com/artur0sky/i18n-bakery" target="_blank" rel="noreferrer noopener" className="mt-5 inline-flex items-center gap-2 text-sm text-ink-200 hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
            <IconBrandGithub aria-hidden="true" size={17} /> GitHub <IconArrowRight aria-hidden="true" size={14} />
          </a>
        </div>
        <InstallCommand />
      </section>
    </div>
  )
}
