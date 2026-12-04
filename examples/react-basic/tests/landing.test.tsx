import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { I18nProvider, useI18n } from '@i18n-bakery/react'
import type { I18nConfig, TranslationMap } from '@i18n-bakery/core'
import { TranslationPreview } from '../src/components/organisms/TranslationPreview'
import { usePlaygroundStore } from '../src/features/playground/playgroundStore'
import { InstallCommand } from '../src/shared/ui/molecules/InstallCommand'
import en from '../public/locales/en-US/home.json'
import es from '../public/locales/es-MX/home.json'
import itLocale from '../public/locales/it/home.json'
import ja from '../public/locales/ja/home.json'

const catalogs: Record<string, TranslationMap> = { 'en-US': en, 'es-MX': es, it: itLocale, ja }
const clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
const config: I18nConfig = {
  locale: 'en-US',
  fallbackLocale: 'en-US',
  loader: { load: async (locale, namespace) => namespace === 'home' ? catalogs[locale] ?? null : null },
}

function ChangeLanguage() {
  const { setLocale } = useI18n()
  return <button onClick={() => setLocale('es-MX')}>Español</button>
}

afterEach(() => {
  cleanup()
  usePlaygroundStore.setState({ count: 1 })
  if (clipboardDescriptor) Object.defineProperty(navigator, 'clipboard', clipboardDescriptor)
  else Reflect.deleteProperty(navigator, 'clipboard')
  vi.restoreAllMocks()
})

describe('landing preview', () => {
  it('updates plural forms, preserves the count when changing language, and reveals the easter egg', async () => {
    render(<I18nProvider config={config}><ChangeLanguage /><TranslationPreview /></I18nProvider>)
    expect(await screen.findByText('1 loaf ready to share')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Add a loaf' }))
    expect(screen.getByText('2 loaves ready to share')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Español' }))
    expect(await screen.findByText('2 panes listos para compartir')).toBeTruthy()
    for (let index = 0; index < 5; index++) fireEvent.click(screen.getByRole('button', { name: 'Agregar un pan' }))
    expect(screen.getByText(es.landing.easterEgg)).toBeTruthy()
  })

  it.each([
    ['en-US', en.landing.loaves_0],
    ['es-MX', es.landing.loaves_0],
    ['it', itLocale.landing.loaves_0],
    ['ja', ja.landing.loaves_0],
  ])('renders the zero form in %s', async (locale, expected) => {
    usePlaygroundStore.setState({ count: 0 })
    render(<I18nProvider config={{ ...config, locale }}><TranslationPreview /></I18nProvider>)
    expect(await screen.findByText(expected)).toBeTruthy()
  })

  it('disables the count controls at the preview limits', async () => {
    usePlaygroundStore.setState({ count: 0 })
    render(<I18nProvider config={config}><TranslationPreview /></I18nProvider>)
    expect((await screen.findByRole('button', { name: 'Remove a loaf' }) as HTMLButtonElement).disabled).toBe(true)
    usePlaygroundStore.setState({ count: 12 })
    await waitFor(() => expect((screen.getByRole('button', { name: 'Add a loaf' }) as HTMLButtonElement).disabled).toBe(true))
  })
})

describe('install command', () => {
  it('copies the real command and reports success', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    render(<I18nProvider config={config}><InstallCommand /></I18nProvider>)
    fireEvent.click(await screen.findByRole('button', { name: en.landing.copy }))
    expect(await screen.findByText(en.landing.copied)).toBeTruthy()
    expect(writeText).toHaveBeenCalledWith('pnpm add @i18n-bakery/core @i18n-bakery/react')
  })

  it('reports clipboard failures instead of claiming success', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: vi.fn().mockRejectedValue(new Error('Denied')) } })
    render(<I18nProvider config={config}><InstallCommand /></I18nProvider>)
    fireEvent.click(await screen.findByRole('button', { name: en.landing.copy }))
    await waitFor(() => expect(screen.getByText(en.landing.copyError)).toBeTruthy())
  })
})
