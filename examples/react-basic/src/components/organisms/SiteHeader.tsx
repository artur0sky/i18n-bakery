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
  IconMenu2,
  IconRobot,
  IconX,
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
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const currentLocale = LOCALES.find((item) => item.value === locale) ?? LOCALES[0]

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !dropdownRef.current?.contains(event.target)) {
        setIsLocaleOpen(false)
      }
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) {
        setIsMenuOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsLocaleOpen(false)
        if (menuRef.current?.contains(document.activeElement)) menuButtonRef.current?.focus()
        setIsMenuOpen(false)
      }
    }

    function handleHistoryChange() {
      setIsMenuOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('popstate', handleHistoryChange)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('popstate', handleHistoryChange)
    }
  }, [])

  return (
    <header>
      <nav
        ref={navRef}
        aria-label={t('app_name')}
        className="sticky top-0 z-40 border-b border-white/7 bg-surface-0/80 backdrop-blur-xl"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between">
            <Link
              href="/"
              onClick={() => setIsMenuOpen(false)}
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

            <div className="hidden items-center gap-1 lg:flex">
              {NAV_ITEMS.map(({ path, key, Icon }) => {
                const isActive = location === path

                return (
                  <Link
                    key={path}
                    href={path}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative flex min-h-11 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                      isActive
                        ? 'bg-surface-3 text-ink-50'
                        : 'text-ink-400 hover:bg-white/5 hover:text-ink-100'
                    } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400`}
                  >
                    <Icon aria-hidden="true" size={13} />
                    <span>{t(`nav.${key}`)}</span>
                  </Link>
                )
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  aria-expanded={isLocaleOpen}
                  aria-controls={isLocaleOpen ? 'locale-menu' : undefined}
                  onClick={() => {
                    setIsMenuOpen(false)
                    setIsLocaleOpen((open) => !open)
                  }}
                  className="flex min-h-11 items-center justify-between gap-2 rounded-lg border border-white/8 bg-surface-1 px-3 py-1.5 text-xs font-semibold text-ink-200 transition-colors hover:border-white/20 hover:text-ink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:min-w-[140px]"
                >
                  <span className="flex items-center gap-2">
                    <ReactCountryFlag
                      aria-hidden="true"
                      countryCode={currentLocale.flag}
                      svg
                      style={{ width: '16px', height: '12px', borderRadius: '2px', objectFit: 'cover' }}
                    />
                    <span className="sr-only sm:not-sr-only">{currentLocale.label}</span>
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
                            className={`flex min-h-11 w-full items-center justify-between rounded-lg px-3 py-2 text-xs transition-colors duration-150 ${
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
              <button
                ref={menuButtonRef}
                type="button"
                aria-label={isMenuOpen ? t('nav.close_menu') : t('nav.open_menu')}
                aria-expanded={isMenuOpen}
                aria-controls={isMenuOpen ? 'mobile-navigation' : undefined}
                onClick={() => {
                  setIsLocaleOpen(false)
                  setIsMenuOpen((open) => !open)
                }}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-white/8 bg-surface-1 text-ink-100 transition-colors hover:border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 lg:hidden"
              >
                {isMenuOpen ? <IconX aria-hidden="true" size={20} /> : <IconMenu2 aria-hidden="true" size={20} />}
              </button>
            </div>
          </div>

          {isMenuOpen && (
            <div id="mobile-navigation" ref={menuRef} className="grid grid-cols-2 gap-1 pb-2 sm:grid-cols-5 lg:hidden">
              {NAV_ITEMS.map(({ path, key, Icon }) => {
                const isActive = location === path

                return (
                  <Link
                    key={path}
                    href={path}
                    onClick={() => setIsMenuOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-11 min-w-0 items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-surface-3 text-ink-50'
                        : 'text-ink-400 hover:text-ink-100'
                    } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400`}
                  >
                    <Icon aria-hidden="true" size={12} className="shrink-0" />
                    <span className="min-w-0 break-words">{t(`nav.${key}`)}</span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}
