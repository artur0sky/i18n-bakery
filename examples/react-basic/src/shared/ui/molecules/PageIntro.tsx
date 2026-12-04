interface PageIntroProps {
  title: string
  description: string
}

export function PageIntro({ title, description }: PageIntroProps) {
  return (
    <header className="landing-grid mb-8 rounded-xl border border-white/8 px-6 py-10 sm:px-10 sm:py-12">
      <p className="mb-4 font-mono text-xs uppercase tracking-[0.16em] text-amber-400" translate="no">i18n-bakery</p>
      <h1 className="text-3xl font-semibold tracking-tight text-ink-50 sm:text-4xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-ink-300">{description}</p>
    </header>
  )
}
