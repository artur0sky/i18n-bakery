import { Logger } from './Logger';
import type { MachineTranslator } from './MachineTranslation';
export type Locale = string;
export type Namespace = string;
export type Key = string;
export type TranslationValue = string | { [key: string]: TranslationValue };
export type TranslationMap = Record<Key, TranslationValue>;
export type NamespaceMap = Record<Namespace, TranslationMap>;
export type LocaleMap = Record<Locale, NamespaceMap>;

/**
 * Supported output formats for translation files.
 */
export type OutputFormat = 'json' | 'yml' | 'yaml' | 'toml' | 'toon';

export interface TaskScheduler {
  /** Runs `task` later without blocking the caller (idle time when possible). */
  schedule(task: () => void): void;
}

export interface AutoTranslateOptions {
  /**
   * Also translate the default text passed to `t(key, 'Default')`.
   * @default true
   */
  translateDefaultText?: boolean;
  /** Language of default texts. @default fallbackLocale */
  sourceLocale?: Locale;
  maxTextLength?: number;
  /** Maximum queued translations; extra requests are dropped. @default 500 */
  maxQueue?: number;
  /** Merges UI notifications of finished translations. @default 32 */
  notifyDelayMs?: number;
  /** Custom scheduling, defaults to requestIdleCallback / setTimeout. */
  scheduler?: TaskScheduler;
}

/**
 * Per-call options accepted as the last `t()` argument (alongside interpolation vars).
 */
export interface TranslateCallOptions {
  /** Overrides the global `autoTranslate` flag for this text. */
  autoTranslate?: boolean;
  /** Overrides the global `speechable` flag for this text. */
  speechable?: boolean;
}

export interface I18nConfig {
  /**
   * Active locale. When omitted, a registered detector plugin
   * (e.g. `BrowserLanguageDetector`) decides, then `fallbackLocale`.
   */
  locale?: Locale;
  fallbackLocale?: Locale;
  supportedLocales?: Locale[];
  loader?: Loader;
  saver?: TranslationSaver; // New Port
  saveMissing?: boolean;    // Feature Flag
  debug?: boolean;
  logger?: Logger;          // Logger Port
  /**
   * Default namespace to use when no namespace is specified in the key.
   * If not set, keys without namespace will use a file named after the locale (e.g., 'en-US.json').
   * @default undefined (uses locale-named file like i18next)
   */
  defaultNamespace?: Namespace;
  /**
   * Output format for translation files.
   * @default 'json'
   */
  outputFormat?: OutputFormat;
  /**
   * Pluralization strategy to use.
   * - 'suffix': i18next-style (key, key_plural, key_0, key_1)
   * - 'cldr': CLDR-style (key_one, key_other, key_zero, key_few, key_many)
   * @default 'suffix'
   */
  pluralizationStrategy?: 'suffix' | 'cldr';
  /**
   * Message format to use for interpolation.
   * - 'mustache': Simple {{variable}} syntax
   * - 'icu': ICU MessageFormat syntax
   * @default 'mustache'
   */
  messageFormat?: 'mustache' | 'icu';
  /**
   * File structure for translation files.
   * - 'nested': Nested JSON objects (e.g., { "home": { "title": "..." } })
   * - 'flat': Flat key-value pairs (e.g., { "home.title": "..." })
   * @default 'nested'
   */
  fileStructure?: 'nested' | 'flat';
  /**
   * Plugin instances to register.
   */
  plugins?: any[];
  /**
   * Optional machine translator (e.g. `ChromeTranslator`). When a key exists in
   * `fallbackLocale` but not in the active locale, it is translated on-device
   * and cached in memory. Requires `fallbackLocale`.
   */
  machineTranslator?: MachineTranslator;
  /**
   * Global switch for automatic translation. A per-text `autoTranslate` option
   * always overrides it in both directions.
   * @default true when `machineTranslator` is set
   */
  autoTranslate?: boolean;
  autoTranslateOptions?: AutoTranslateOptions;
  /**
   * Global default for "this text may be read aloud". A per-text `speechable`
   * option always overrides it in both directions.
   * @default false
   */
  speechable?: boolean;
}

export interface Loader {
  load(locale: Locale, namespace: Namespace): Promise<TranslationMap | null>;
}

export interface TranslationSaver {
  save(locale: Locale, namespace: Namespace, key: Key, value: string): Promise<void>;
}

export interface Formatter {
  interpolate(text: string, vars?: Record<string, any>): string;
}

export interface Store {
  get(locale: Locale, namespace: Namespace, key: Key): string | undefined;
  set(locale: Locale, namespace: Namespace, key: Key, value: string): void;
  setNamespace(locale: Locale, namespace: Namespace, translations: TranslationMap): void;
  has(locale: Locale, namespace: Namespace, key: Key): boolean;
  getAll(locale: Locale): NamespaceMap;
}

// Re-export Pluralization interfaces

// Re-export Pluralization interfaces
export * from './Pluralization';

// Re-export Plugin interfaces
export * from './Plugin';

// Native machine translation & speech
export * from './MachineTranslation';
export * from './LanguageDetector';
export * from './LanguageTag';

// Logger
export * from './Logger';
export * from '../adapters/ConsoleLogger';
