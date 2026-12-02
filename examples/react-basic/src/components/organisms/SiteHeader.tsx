import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'wouter'
import { useI18n, useTranslation } from '@i18n-bakery/react'
import ReactCountryFlag from 'react-country-flag'
import {
  IconBook,
  IconBolt,
  IconBread,
  IconChevronDown,
  IconHome,
  IconMap,
  IconRobot,
} from '@tabler/icons-react'
import { APP_VERSION } from '../../shared/config/site'

const LOCALES = [
  { value: 'en-US', label: 'English (US)', flag: 'US', soon: false },
  { value: 'es-MX', label: 'Español (MX)', flag: 'MX', soon: false },
  { value: 'it', label: 'Italiano', flag: 'IT', soon: false },
  { value: 'ja', label: '日本語', flag: 'JP', soon: false },
  { value: 'fr', label: 'Français', flag: 'FR', soon: true },
  { value: 'pt', label: 'Português', flag: 'PT', soon: true },
  { value: 'zh', label: '中文', flag: 'CN', soon: true },
  { value: 'ru', label: 'Русский', flag: 'RU', soon: true },
  { value: 'ko', label: '한국어', flag: 'KR', soon: true },
  { value: 'de', label: 'Deutsch', flag: 'DE', soon: true },
] as const

const NAV_ITEMS = [
  { path: '/', key: 'home', Icon: IconHome },
  { path: '/showcase', key: 'showcase', Icon: IconBolt },
  { path: '/docs', key: 'docs', Icon: IconBook },
  { path: '/roadmap', key: 'roadmap', Icon: IconMap },
  { path: '/tray', key: 'tray', Icon: IconRobot },
]

export function SiteHeader() {
  const { t } = useTranslation('common')
  const { setLocale, locale } = useI18n()
  const [location] = useLocation()
  const [isLocaleOpen, setIsLocaleOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const currentLocale = LOCALES.find((item) => item.value === locale) ?? LOCALES[0]

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !dropdownRef.current?.contains(event.target)) {
        setIsLocaleOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsLocaleOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <header>
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-50 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"
      />
      <nav
        aria-label={t('app_name')}
        className="sticky top-0 z-40 border-b border-white/7 bg-surface-0/80 backdrop-blur-xl"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between">
            <Link
              href="/"
              className="group flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <IconBread
                aria-hidden="true"
                size={22}
                className="text-amber-400 transition-transform duration-200 group-hover:rotate-6 group-hover:scale-110"
              />
              <span className="text-sm font-bold tracking-tight text-ink-50">{t('app_name')}</span>
              <span className="hidden items-center rounded-md border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-amber-400 sm:inline-flex">
                v{APP_VERSION}
              </span>
            </Link>

            <div className="hidden items-center gap-1 md:flex">
              {NAV_ITEMS.map(({ path, key, Icon }) => {
                const isActive = location === path

                return (
                  <Link
                    key={path}
                    href={path}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-amber-500/8 text-amber-400'
                        : 'text-ink-400 hover:bg-white/5 hover:text-ink-100'
                    } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400`}
                  >
                    <Icon aria-hidden="true" size={13} />
                    <span>{t(`nav.${key}`)}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-2 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-500 to-transparent"
                      />
                    )}
                  </Link>
                )
              })}
            </div>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                aria-expanded={isLocaleOpen}
                aria-controls={isLocaleOpen ? 'locale-menu' : undefined}
                onClick={() => setIsLocaleOpen((open) => !open)}
                className="flex min-w-[140px] items-center justify-between gap-2 rounded-xl border border-white/8 bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink-200 shadow-sm transition-all hover:border-white/20 hover:text-ink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <span className="flex items-center gap-2">
                  <ReactCountryFlag
                    aria-hidden="true"
                    countryCode={currentLocale.flag}
                    svg
                    style={{ width: '16px', height: '12px', borderRadius: '2px', objectFit: 'cover' }}
                  />
                  {currentLocale.label}
                </span>
                <IconChevronDown
                  aria-hidden="true"
                  size={12}
                  className={`text-ink-500 transition-transform duration-200 ${isLocaleOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {isLocaleOpen && (
                <div
                  id="locale-menu"
                  className="animate-in fade-in slide-in-from-top-2 absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-white/10 bg-surface-2 shadow-2xl duration-150"
                >
                  <div className="no-scrollbar max-h-[400px] space-y-0.5 overflow-y-auto p-1.5">
                    {LOCALES.map((localeOption) => {
                      const isActive = locale === localeOption.value

                      return (
                        <button
                          key={localeOption.value}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => {
                            if (!localeOption.soon) setLocale(localeOption.value)
                            setIsLocaleOpen(false)
                          }}
                          disabled={localeOption.soon}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs transition-all duration-100 ${
                            isActive
                              ? 'bg-amber-500 font-bold text-surface-0'
                              : localeOption.soon
                                ? 'cursor-not-allowed text-ink-600 opacity-60'
                                : 'text-ink-400 hover:bg-white/5 hover:text-ink-50'
                          } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400`}
                        >
                          <span className="flex items-center gap-2">
                            <ReactCountryFlag
                              aria-hidden="true"
                              countryCode={localeOption.flag}
                              svg
                              style={{ width: '16px', height: '12px', borderRadius: '1.5px', objectFit: 'cover' }}
                            />
                            {localeOption.label}
                          </span>
                          {localeOption.soon && (
                            <span className="rounded-md border border-white/5 bg-white/5 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-tighter text-ink-600">
                              {t('locale.soon')}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-2 md:hidden">
            {NAV_ITEMS.map(({ path, key, Icon }) => {
              const isActive = location === path

              return (
                <Link
                  key={path}
                  href={path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-amber-500/8 text-amber-400'
                      : 'text-ink-400 hover:text-ink-100'
                  } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400`}
                >
                  <Icon aria-hidden="true" size={12} />
                  {t(`nav.${key}`)}
                </Link>
              )
            })}
          </div>
        </div>
      </nav>
    </header>
  )
}
