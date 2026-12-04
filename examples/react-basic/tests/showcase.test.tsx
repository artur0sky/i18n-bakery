import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { NumberFormatPlugin } from '@i18n-bakery/core'
import type { I18nConfig, MachineTranslationStatus, TranslationMap } from '@i18n-bakery/core'
import { I18nProvider } from '@i18n-bakery/react'
import { ShowcasePage } from '../src/pages/showcase/ShowcasePage'
import en from '../public/locales/en-US/showcase.json'
import es from '../public/locales/es-MX/showcase.json'
import itLocale from '../public/locales/it/showcase.json'
import ja from '../public/locales/ja/showcase.json'

const locales = [
  { locale: 'en-US', catalog: en, ordinals: ['1st place', '2nd place'], price: 'Price: ', discount: 'Discount: ', views: ' views' },
  { locale: 'es-MX', catalog: es, ordinals: ['1.º puesto', '2.º puesto'], price: 'Precio: ', discount: 'Descuento: ', views: ' vistas' },
  { locale: 'it', catalog: itLocale, ordinals: ['1º posto', '2º posto'], price: 'Prezzo: ', discount: 'Sconto: ', views: ' visualizzazioni' },
  { locale: 'ja', catalog: ja, ordinals: ['第1位', '第2位'], price: '価格：', discount: '割引：', views: ' 回の表示' },
]

afterEach(cleanup)

describe.each(locales)('Showcase in $locale', ({ locale, catalog, ordinals, price, discount, views }) => {
  const config: I18nConfig = {
    locale,
    fallbackLocale: 'en-US',
    defaultNamespace: 'common',
    plugins: [new NumberFormatPlugin()],
    loader: {
      load: async (requestedLocale, namespace): Promise<TranslationMap | null> => {
        if (namespace !== 'showcase') return null
        return locales.find(item => item.locale === requestedLocale)?.catalog ?? null
      },
    },
  }

  it('renders formatted currency, whole percentages and compact values', async () => {
    render(<I18nProvider config={config}><ShowcasePage /></I18nProvider>)
    fireEvent.click(await screen.findByRole('button', { name: catalog.sections.formatting.title }))

    const currency = new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(42.5)
    const percent = new Intl.NumberFormat(locale, {
      style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2,
    }).format(0.15)
    const compact = new Intl.NumberFormat(locale, { notation: 'compact', compactDisplay: 'short' }).format(1250000)

    expect(screen.getByText('Currency: {price|currency:USD}').nextElementSibling?.textContent).toBe(`${price}${currency}`)
    expect(screen.getByText('Percentage: {val|percent}').nextElementSibling?.textContent).toBe(`${discount}${percent}`)
    expect(screen.getByText('Compact: {views|compact}').nextElementSibling?.textContent).toBe(`${compact}${views}`)
  })

  it('renders localized ICU ordinals and updates suffix plurals', async () => {
    render(<I18nProvider config={config}><ShowcasePage /></I18nProvider>)
    fireEvent.click(await screen.findByRole('button', { name: catalog.sections.pluralization.title }))

    expect(screen.getByText(ordinals[0])).toBeTruthy()
    expect(screen.getByText(ordinals[1])).toBeTruthy()
    expect(screen.getAllByText(catalog.tests.plural.value_0).length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: '+' }))
    expect(screen.getByText(catalog.tests.plural.value.replace('{{count}}', '1'))).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '+' }))
    expect(screen.getByText(catalog.tests.plural.value_plural.replace('{{count}}', '2'))).toBeTruthy()
  })
})

it('updates localized ICU ordinals after changing language in the React demo', async () => {
  const config: I18nConfig = {
    locale: 'en-US',
    fallbackLocale: 'en-US',
    plugins: [new NumberFormatPlugin()],
    loader: {
      load: async (locale, namespace) => namespace === 'showcase'
        ? locales.find(item => item.locale === locale)?.catalog ?? null
        : null,
    },
  }
  render(<I18nProvider config={config}><ShowcasePage /></I18nProvider>)
  fireEvent.click(await screen.findByRole('button', { name: en.sections.react.title }))
  fireEvent.click(screen.getByRole('button', { name: 'ja' }))
  fireEvent.click(await screen.findByRole('button', { name: ja.sections.pluralization.title }))
  expect(screen.getByText('第1位')).toBeTruthy()
  expect(screen.getByText('第2位')).toBeTruthy()
})

it('updates the native model status and sample after preparing the language pack', async () => {
  let status: MachineTranslationStatus = 'downloadable'
  const config: I18nConfig = {
    locale: 'es-MX',
    fallbackLocale: 'en-US',
    autoTranslateOptions: { notifyDelayMs: 0 },
    loader: { load: async (locale, namespace) => namespace === 'showcase'
      ? locales.find(item => item.locale === locale)?.catalog ?? null
      : null },
    machineTranslator: {
      availability: async () => status,
      prepare: async () => { status = 'available' },
      translate: async text => text === 'Fresh bread comes out of the oven every morning.'
        ? 'Cada mañana sale pan fresco del horno.'
        : text,
    },
  }
  render(<I18nProvider config={config}><ShowcasePage /></I18nProvider>)
  fireEvent.click(await screen.findByRole('button', { name: es.sections.native.title }))
  expect(await screen.findByText(es.nativeDemo.translation.status.downloadable)).toBeTruthy()
  fireEvent.click(await screen.findByRole('button', { name: es.nativeDemo.translation.enable }))
  expect(await screen.findByText(es.nativeDemo.translation.status.available)).toBeTruthy()
  await waitFor(() => expect(screen.queryByRole('button', { name: es.nativeDemo.translation.enable })).toBeNull())
  expect(await screen.findByText('Cada mañana sale pan fresco del horno.')).toBeTruthy()
})
