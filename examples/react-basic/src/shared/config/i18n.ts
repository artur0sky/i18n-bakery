import {
  BrowserLanguageDetector,
  CapitalizePlugin,
  ChromeTranslator,
  HttpBackend,
  NumberFormatPlugin,
} from '@i18n-bakery/core'
import type { I18nConfig } from '@i18n-bakery/core'

export const browserLanguageDetector = new BrowserLanguageDetector()

const httpBackend = new HttpBackend()

export const i18nConfig: I18nConfig = {
  fallbackLocale: 'en-US',
  supportedLocales: ['en-US', 'es-MX', 'it', 'ja'],
  defaultNamespace: 'common',
  plugins: [
    httpBackend,
    new NumberFormatPlugin(),
    new CapitalizePlugin(),
    browserLanguageDetector,
  ],
  loader: httpBackend,
  machineTranslator: new ChromeTranslator(),
  autoTranslate: true,
  autoTranslateOptions: {
    sourceLocale: 'en-US',
  },
  speechable: false,
}
