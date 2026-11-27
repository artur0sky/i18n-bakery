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

export interface LanguageDetectorPlugin extends Plugin {
  detect(): Locale | undefined;
}

export function isLanguageDetector(plugin: Plugin): plugin is LanguageDetectorPlugin {
  return plugin.metadata.type === 'detector' && typeof (plugin as Partial<LanguageDetectorPlugin>).detect === 'function';
}
