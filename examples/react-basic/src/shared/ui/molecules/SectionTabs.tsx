import { useId, useRef, useState } from 'react'
import type { ComponentType } from 'react'
import { IconChevronDown } from '@tabler/icons-react'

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
  inline?: boolean
}

export function SectionTabs<T extends string>({ label, items, active, onChange, inline = false }: SectionTabsProps<T>) {
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const groupId = useId()
  const activeLabel = items.find((item) => item.id === active)?.label ?? label

  return (
    <div
      className="rounded-lg border border-white/8 bg-surface-1 p-1"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false)
          toggleRef.current?.focus()
        }
      }}
    >
      {!inline && (
        <button
          ref={toggleRef}
          type="button"
          aria-label={`${label}: ${activeLabel}`}
          aria-controls={groupId}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-3 text-left text-sm font-medium text-ink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 md:hidden"
        >
          <span>{activeLabel}</span>
          <IconChevronDown aria-hidden="true" size={16} className={`shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
        </button>
      )}
      <div
        id={groupId}
        role="group"
        aria-label={label}
        className={inline
          ? 'grid grid-cols-2 gap-1 sm:[grid-template-columns:repeat(auto-fit,minmax(150px,1fr))]'
          : `${open ? 'flex' : 'hidden'} flex-col gap-1 md:flex`}
      >
        {items.map(({ id, label: itemLabel, Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={active === id}
            onClick={() => {
              onChange(id)
              setOpen(false)
              if (!inline && open) toggleRef.current?.focus()
            }}
            className={`flex min-h-11 min-w-0 items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium leading-5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              active === id ? 'bg-surface-3 text-ink-50' : 'text-ink-300 hover:bg-surface-2 hover:text-ink-50'
            }`}
          >
            <span aria-hidden="true" className="shrink-0"><Icon size={15} /></span>
            <span className="min-w-0 break-words">{itemLabel}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
