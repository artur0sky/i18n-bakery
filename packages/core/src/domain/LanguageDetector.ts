/**
 * 🥯 i18n-bakery - Language detector contract (Domain Layer)
 *
 * Mirrors the `BrowserLanguageDetector` plugin planned in WORKPLAN phase 17:
 * a plugin of type `detector` exposing a synchronous `detect()`.
 * Native translation never detects languages itself; it only consumes the
 * locale that `I18nService.setLocale()` receives, wherever it came from.
 */

import { Locale } from './types';
import { Plugin } from './Plugin';

export interface DetectorContext {
  supportedLocales?: Locale[];
  fallbackLocale?: Locale;
}

export interface LanguageDetectorPlugin extends Plugin {
  detect(): Locale | undefined;
  /** All valid candidates by priority (i18next `detect()` returns this list). */
  detectAll?(): Locale[];
  /** Receives the I18n config limits before detection. */
  configure?(context: DetectorContext): void;
  /** Called by I18nService after every locale change so the choice can persist. */
  cacheUserLanguage?(locale: Locale): void;
}

export function isLanguageDetector(plugin: Plugin): plugin is LanguageDetectorPlugin {
  return plugin.metadata.type === 'detector' && typeof (plugin as Partial<LanguageDetectorPlugin>).detect === 'function';
}
