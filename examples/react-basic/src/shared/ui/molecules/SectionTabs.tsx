import type { ComponentType } from 'react'

interface SectionTab<T extends string> {
  id: T
  label: string
  Icon: ComponentType<{ size?: number; className?: string }>
}

interface SectionTabsProps<T extends string> {
  label: string
  items: SectionTab<T>[]
  active: T
  onChange: (id: T) => void
}

export function SectionTabs<T extends string>({ label, items, active, onChange }: SectionTabsProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="grid w-full grid-cols-2 gap-1 rounded-lg border border-white/8 bg-surface-1 p-1 sm:[grid-template-columns:repeat(auto-fit,minmax(150px,1fr))]"
    >
      {items.map(({ id, label: itemLabel, Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={active === id}
          onClick={() => onChange(id)}
          className={`flex min-h-11 min-w-0 items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium leading-5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
            active === id ? 'bg-surface-3 text-ink-50' : 'text-ink-300 hover:bg-surface-2 hover:text-ink-50'
          }`}
        >
          <span aria-hidden="true"><Icon size={15} /></span>
          {itemLabel}
        </button>
      ))}
    </div>
  )
}
