import { describe, it, expect } from 'vitest';
import { BrowserLanguageDetector, DetectionEnvironment, I18nService } from '../src/index';

function env(partial: Partial<DetectionEnvironment & { cookieJar: string }> = {}): DetectionEnvironment {
  const store = new Map<string, string>();
  const local = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
  return { navigator: { languages: ['fr-FR', 'fr'] }, localStorage: local, document: { cookie: '', documentElement: { lang: 'it' } }, ...partial } as DetectionEnvironment;
}

describe('BrowserLanguageDetector (i18next-browser-languagedetector parity)', () => {
  it('uses i18next defaults: querystring → cookie → localStorage → sessionStorage → navigator → htmlTag', () => {
    expect(new BrowserLanguageDetector({}, env()).detectAll()).toEqual(['fr-FR', 'fr', 'it']);
    const withQuery = env({ location: { search: '?lng=de' } });
    expect(new BrowserLanguageDetector({}, withQuery).detect()).toBe('de');
  });

  it('reads cookie i18next and localStorage i18nextLng', () => {
    const e = env();
    e.document!.cookie = 'a=1; i18next=pt-BR';
    expect(new BrowserLanguageDetector({}, e).detect()).toBe('pt-BR');
    e.document!.cookie = '';
    e.localStorage!.setItem('i18nextLng', 'ja');
    expect(new BrowserLanguageDetector({}, e).detect()).toBe('ja');
  });

  it('honours custom order and lookup names', () => {
    const e = env({ location: { search: '?locale=nl', pathname: '/de/page', hostname: 'es.example.com', hash: '#/it' } });
    expect(new BrowserLanguageDetector({ order: ['querystring'], lookupQuerystring: 'locale' }, e).detect()).toBe('nl');
    expect(new BrowserLanguageDetector({ order: ['path'] }, e).detect()).toBe('de');
    expect(new BrowserLanguageDetector({ order: ['subdomain'] }, e).detect()).toBe('es');
    expect(new BrowserLanguageDetector({ order: ['hash'] }, e).detect()).toBe('it');
  });

  it('matches against supportedLngs like i18next (exact, then primary language)', () => {
    const d = new BrowserLanguageDetector({ supportedLngs: ['en', 'fr'] }, env());
    expect(d.detect()).toBe('fr');
    const none = new BrowserLanguageDetector({ supportedLngs: ['en'], fallbackLng: 'en' }, env());
    expect(none.detect()).toBe('en');
  });

  it('caches into localStorage by default and writes a safe cookie when asked', () => {
    const e = env();
    const d = new BrowserLanguageDetector({ caches: ['localStorage', 'cookie'], cookieMinutes: 10, cookieOptions: { sameSite: 'strict' } }, e);
    d.cacheUserLanguage('es-MX');
    expect(e.localStorage!.getItem('i18nextLng')).toBe('es-MX');
    expect(e.document!.cookie).toBe('i18next=es-MX; Max-Age=600; Path=/; SameSite=strict');
  });

  it('never persists excluded or malformed languages', () => {
    const e = env();
    const d = new BrowserLanguageDetector({}, e);
    d.cacheUserLanguage('cimode');
    d.cacheUserLanguage('<script>');
    expect(e.localStorage!.getItem('i18nextLng')).toBeNull();
  });

  it('drops hostile values and survives blocked storage', () => {
    const e = env({ location: { search: '?lng=%3Cscript%3E' } });
    e.localStorage = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
    const d = new BrowserLanguageDetector({}, e);
    expect(d.detect()).toBe('fr-FR');
    expect(() => d.cacheUserLanguage('es')).not.toThrow();
  });

  it('supports Iso15897 conversion and custom detectors', () => {
    expect(new BrowserLanguageDetector({ convertDetectedLanguage: 'Iso15897' }, env()).detect()).toBe('fr_FR');
    const d = new BrowserLanguageDetector({ order: ['mine'] }, env()).addDetector({ name: 'mine', lookup: () => 'ko' });
    expect(d.detect()).toBe('ko');
  });

  it('works without any browser globals (SSR)', () => {
    expect(new BrowserLanguageDetector({}, {}).detect()).toBeUndefined();
  });
});

describe('I18nService + detector (migration from i18next)', () => {
  it('cimode returns the bare key like i18next', () => {
    const i18n = new I18nService({ locale: 'cimode', defaultNamespace: 'c' });
    i18n.addTranslations('cimode', 'c', { a: 'Hello' });
    expect(i18n.t('c:a', 'Default')).toBe('a');
  });

  it('uses the detected locale when `locale` is omitted, limited by supportedLocales', () => {
    const detector = new BrowserLanguageDetector({}, env());
    const i18n = new I18nService({ fallbackLocale: 'en', supportedLocales: ['en', 'fr'], plugins: [detector] });
    expect(i18n.getCurrentLocale()).toBe('fr');
  });

  it('explicit `locale` wins over detection, like i18next `lng`', () => {
    const i18n = new I18nService({ locale: 'en', plugins: [new BrowserLanguageDetector({}, env())] });
    expect(i18n.getCurrentLocale()).toBe('en');
  });

  it('caches the language after setLocale', async () => {
    const e = env();
    const i18n = new I18nService({ locale: 'en', plugins: [new BrowserLanguageDetector({}, e)] });
    await i18n.setLocale('de');
    expect(e.localStorage!.getItem('i18nextLng')).toBe('de');
  });

  it('falls back to fallbackLocale, then en, when nothing is detected', () => {
    expect(new I18nService({ fallbackLocale: 'es', plugins: [new BrowserLanguageDetector({}, {})] }).getCurrentLocale()).toBe('es');
    expect(new I18nService({}).getCurrentLocale()).toBe('en');
  });
});
