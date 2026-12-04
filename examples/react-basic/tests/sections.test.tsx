import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { I18nProvider } from '@i18n-bakery/react'
import type { I18nConfig, TranslationMap } from '@i18n-bakery/core'
import { DocsPage } from '../src/pages/docs/DocsPage'
import { RoadmapPage } from '../src/pages/roadmap/RoadmapPage'
import { TrayPage } from '../src/pages/tray/TrayPage'
import docs from '../public/locales/en-US/docs.json'
import roadmap from '../public/locales/en-US/roadmap.json'
import tray from '../public/locales/en-US/tray.json'

const catalogs: Record<string, TranslationMap> = { docs, roadmap, tray }
const config: I18nConfig = {
  locale: 'en-US',
  fallbackLocale: 'en-US',
  loader: { load: async (_locale, namespace) => catalogs[namespace] ?? null },
}

afterEach(cleanup)

it('switches documentation sections and exposes the selected control', async () => {
  render(<I18nProvider config={config}><DocsPage /></I18nProvider>)
  const namespaces = await screen.findByRole('button', { name: docs.sections.namespaces })
  fireEvent.click(namespaces)
  expect(namespaces.getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByText(docs.namespaces.colon_syntax)).toBeTruthy()
})

it('switches Tray sections and exposes the selected control', async () => {
  render(<I18nProvider config={config}><TrayPage /></I18nProvider>)
  const tools = await screen.findByRole('button', { name: tray.tabs.tools })
  fireEvent.click(tools)
  expect(tools.getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByText(tray.tools.check_pantry.desc)).toBeTruthy()
  const bake = screen.getByRole('button', { name: 'bake_bundle' })
  fireEvent.click(bake)
  expect(bake.getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByText(tray.tools.bake_bundle.desc)).toBeTruthy()
})

it('filters roadmap entries and announces expanded cards', async () => {
  render(<I18nProvider config={config}><RoadmapPage /></I18nProvider>)
  const future = await screen.findByRole('button', { name: roadmap.filters.future })
  fireEvent.click(future)
  expect(future.getAttribute('aria-pressed')).toBe('true')
  expect(screen.queryByText(roadmap.items.phase1.title)).toBeNull()
  const card = screen.getByRole('button', { name: new RegExp(roadmap.items.phase20.title) })
  expect(card.getAttribute('aria-expanded')).toBe('false')
  fireEvent.click(card)
  expect(card.getAttribute('aria-expanded')).toBe('true')
})
