/**
 * 🥯 i18n-bakery - BrowserLanguageDetector
 *
 * Drop-in counterpart of `i18next-browser-languagedetector`: same source names,
 * option names and defaults, so projects migrating from i18next can keep their
 * `detection` settings. Every detected value is validated as a BCP 47 tag.
 */

import { Locale } from '../domain/types';
import { Plugin, PluginConfig, PluginMetadata } from '../domain/Plugin';
import { LanguageDetectorPlugin, DetectorContext } from '../domain/LanguageDetector';
import { normalizeLanguageTag, primaryLanguage } from '../domain/LanguageTag';

export type DetectionSource =
  | 'querystring' | 'hash' | 'cookie' | 'localStorage' | 'sessionStorage'
  | 'navigator' | 'htmlTag' | 'path' | 'subdomain' | (string & {});

export interface CookieOptions {
  path?: string;
  domain?: string;
  sameSite?: 'strict' | 'lax' | 'none';
  secure?: boolean;
}

export interface CustomDetectionSource {
  name: string;
  lookup(options: DetectorOptions): string | string[] | undefined;
  cacheUserLanguage?(locale: Locale, options: DetectorOptions): void;
}

export interface DetectorOptions {
  /** Sources to query, in priority order. */
  order?: DetectionSource[];
  lookupQuerystring?: string;
  lookupCookie?: string;
  lookupLocalStorage?: string;
  lookupSessionStorage?: string;
  lookupFromPathIndex?: number;
  lookupFromSubdomainIndex?: number;
  lookupHash?: string;
  lookupFromHashIndex?: number;
  /** Sources that remember the user's choice. Use `[]` to disable. */
  caches?: Array<'localStorage' | 'sessionStorage' | 'cookie' | (string & {})> | false;
  /** Languages that must never be persisted. */
  excludeCacheFor?: string[];
  cookieMinutes?: number;
  cookieDomain?: string;
  cookieOptions?: CookieOptions;
  /** Restricts results; defaults to the `supportedLocales` of the I18n config. */
  supportedLngs?: Locale[] | false;
  /** Used when `supportedLngs` is set and nothing matches. */
  fallbackLng?: Locale;
  convertDetectedLanguage?: 'Iso15897' | ((locale: string) => string);
}

/** The subset of `window` the detector reads; injectable for tests and SSR. */
export interface DetectionEnvironment {
  location?: { search?: string; hash?: string; pathname?: string; hostname?: string };
  document?: { cookie: string; documentElement?: { lang?: string } };
  navigator?: { languages?: readonly string[]; language?: string; userLanguage?: string };
  localStorage?: Pick<Storage, 'getItem' | 'setItem'>;
  sessionStorage?: Pick<Storage, 'getItem' | 'setItem'>;
}

const DEFAULTS = {
  order: ['querystring', 'cookie', 'localStorage', 'sessionStorage', 'navigator', 'htmlTag'] as DetectionSource[],
  lookupQuerystring: 'lng',
  lookupCookie: 'i18next',
  lookupLocalStorage: 'i18nextLng',
  lookupSessionStorage: 'i18nextLng',
  lookupFromPathIndex: 0,
  lookupFromSubdomainIndex: 0,
  lookupHash: 'lng',
  lookupFromHashIndex: 0,
  caches: ['localStorage'] as NonNullable<DetectorOptions['caches']>,
  excludeCacheFor: ['cimode'],
  cookieMinutes: 525600,
  cookieOptions: { path: '/', sameSite: 'lax' } as CookieOptions
};

const COOKIE_NAME = /^[\w.-]+$/;
const COOKIE_DOMAIN = /^[\w.-]+$/;
const COOKIE_PATH = /^\/[\w\-./]*$/;

function globalEnvironment(): DetectionEnvironment {
  const g = globalThis as Record<string, unknown>;
  const safe = <T,>(read: () => T): T | undefined => {
    try { return read(); } catch { return undefined; } // storage access can throw (privacy modes)
  };
  return {
    location: g.location as DetectionEnvironment['location'],
    document: g.document as DetectionEnvironment['document'],
    navigator: g.navigator as DetectionEnvironment['navigator'],
    localStorage: safe(() => g.localStorage as DetectionEnvironment['localStorage']),
    sessionStorage: safe(() => g.sessionStorage as DetectionEnvironment['sessionStorage'])
  };
}

export class BrowserLanguageDetector implements LanguageDetectorPlugin {
  readonly metadata: PluginMetadata = {
    name: 'browser-language-detector',
    type: 'detector',
    version: '1.0.0',
    description: 'Detects the user language like i18next-browser-languagedetector'
  };
  config: PluginConfig = { enabled: true };

  private options: DetectorOptions;
  private supported?: Locale[];
  private fallback?: Locale;
  private custom = new Map<string, CustomDetectionSource>();

  constructor(options: DetectorOptions = {}, private readonly env?: DetectionEnvironment) {
    this.options = { ...DEFAULTS, ...options };
  }

  configure(context: DetectorContext): void {
    this.supported = context.supportedLocales;
    this.fallback = context.fallbackLocale;
  }

  /** Same extension point as i18next's `addDetector`. Remember to list its name in `order`. */
  addDetector(source: CustomDetectionSource): this {
    this.custom.set(source.name, source);
    return this;
  }

  private environment(): DetectionEnvironment {
    return this.env ?? globalEnvironment();
  }

  private lookupSource(source: string, env: DetectionEnvironment): string[] {
    const o = this.options as Required<Pick<DetectorOptions, 'lookupQuerystring' | 'lookupCookie' | 'lookupLocalStorage' | 'lookupSessionStorage' | 'lookupFromPathIndex' | 'lookupFromSubdomainIndex' | 'lookupHash' | 'lookupFromHashIndex'>>;
    const one = (value: string | null | undefined) => (value ? [value] : []);

    try {
      switch (source) {
        case 'querystring':
          return one(new URLSearchParams(env.location?.search ?? '').get(o.lookupQuerystring));
        case 'hash': {
          const hash = (env.location?.hash ?? '').replace(/^#/, '');
          const fromParam = new URLSearchParams(hash.replace(/^\//, '')).get(o.lookupHash);
          if (fromParam) return [fromParam];
          return one(hash.split('/').filter(Boolean)[o.lookupFromHashIndex]);
        }
        case 'cookie': {
          const name = o.lookupCookie;
          const entry = (env.document?.cookie ?? '').split(';').map(c => c.trim()).find(c => c.startsWith(`${name}=`));
          return one(entry ? decodeURIComponent(entry.slice(name.length + 1)) : undefined);
        }
        case 'localStorage':
          return one(env.localStorage?.getItem(o.lookupLocalStorage));
        case 'sessionStorage':
          return one(env.sessionStorage?.getItem(o.lookupSessionStorage));
        case 'navigator': {
          const nav = env.navigator;
          return [...(nav?.languages ?? []), ...one(nav?.language), ...one(nav?.userLanguage)];
        }
        case 'htmlTag':
          return one(env.document?.documentElement?.lang);
        case 'path':
          return one((env.location?.pathname ?? '').split('/').filter(Boolean)[o.lookupFromPathIndex]);
        case 'subdomain': {
          const labels = (env.location?.hostname ?? '').split('.');
          const min = labels[labels.length - 1] === 'localhost' ? 2 : 3;
          return labels.length >= min ? one(labels[o.lookupFromSubdomainIndex]) : [];
        }
        default: {
          const found = this.custom.get(source)?.lookup(this.options);
          return Array.isArray(found) ? found : one(found);
        }
      }
    } catch {
      return [];
    }
  }

  private convert(raw: string): string | undefined {
    const convert = this.options.convertDetectedLanguage;
    const tag = normalizeLanguageTag(raw);
    if (!tag) return undefined;
    if (!convert) return tag;
    // Iso15897: pt-BR → pt_BR. Custom functions only receive validated tags.
    const converted = convert === 'Iso15897' ? tag.replace('-', '_') : convert(tag);
    return typeof converted === 'string' && converted ? converted : undefined;
  }

  /** Every valid language found, in `order` priority, without duplicates. */
  detectAll(): Locale[] {
    const env = this.environment();
    const found: Locale[] = [];
    for (const source of this.options.order ?? DEFAULTS.order) {
      for (const raw of this.lookupSource(source, env)) {
        const tag = this.convert(raw);
        if (tag && !found.includes(tag)) found.push(tag);
      }
    }
    return found;
  }

  private supportedList(): Locale[] | undefined {
    const list = this.options.supportedLngs === false ? undefined : (this.options.supportedLngs ?? this.supported);
    return list && list.length ? list : undefined;
  }

  /** Best supported match for `code`: exact, then same primary language. */
  private match(code: string, supported: Locale[]): Locale | undefined {
    const lower = code.toLowerCase().replace('_', '-');
    return supported.find(s => s.toLowerCase() === lower)
      ?? supported.find(s => s.toLowerCase() === primaryLanguage(lower))
      ?? supported.find(s => primaryLanguage(s) === primaryLanguage(lower));
  }

  /** First detected language that the app supports (or the first one if no list is set). */
  detect(): Locale | undefined {
    const detected = this.detectAll();
    const supported = this.supportedList();
    if (!supported) return detected[0] ?? this.options.fallbackLng ?? this.fallback;
    for (const code of detected) {
      const hit = this.match(code, supported);
      if (hit) return hit;
    }
    return this.options.fallbackLng ?? this.fallback;
  }

  /** Persists the user's language into the configured `caches`. */
  cacheUserLanguage(locale: Locale): void {
    const tag = normalizeLanguageTag(locale);
    const caches = this.options.caches;
    if (!tag || !caches || (this.options.excludeCacheFor ?? []).includes(locale)) return;

    const env = this.environment();
    for (const target of caches) {
      try {
        if (target === 'localStorage') env.localStorage?.setItem(this.options.lookupLocalStorage ?? DEFAULTS.lookupLocalStorage, tag);
        else if (target === 'sessionStorage') env.sessionStorage?.setItem(this.options.lookupSessionStorage ?? DEFAULTS.lookupSessionStorage, tag);
        else if (target === 'cookie') this.writeCookie(env, tag);
        else this.custom.get(target)?.cacheUserLanguage?.(tag, this.options);
      } catch {
        // A blocked storage must never break language switching.
      }
    }
  }

  private writeCookie(env: DetectionEnvironment, tag: string): void {
    const name = this.options.lookupCookie ?? DEFAULTS.lookupCookie;
    if (!env.document || !COOKIE_NAME.test(name)) return;
    const opts = { ...DEFAULTS.cookieOptions, ...this.options.cookieOptions };
    const domain = this.options.cookieDomain ?? opts.domain;

    const parts = [`${name}=${encodeURIComponent(tag)}`, `Max-Age=${Math.floor((this.options.cookieMinutes ?? DEFAULTS.cookieMinutes) * 60)}`];
    if (opts.path && COOKIE_PATH.test(opts.path)) parts.push(`Path=${opts.path}`);
    if (domain && COOKIE_DOMAIN.test(domain)) parts.push(`Domain=${domain}`);
    if (opts.sameSite) parts.push(`SameSite=${opts.sameSite}`);
    if (opts.secure) parts.push('Secure');
    env.document.cookie = parts.join('; ');
  }
}
