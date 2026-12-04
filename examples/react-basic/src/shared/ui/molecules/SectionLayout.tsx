import type { ReactNode } from 'react'

interface SectionLayoutProps {
  navigation: ReactNode
  children: ReactNode
}

export function SectionLayout({ navigation, children }: SectionLayoutProps) {
  return (
    <div className="grid gap-6 md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="min-w-0">
        <div className="md:sticky md:top-6">{navigation}</div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
