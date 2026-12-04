import { describe, it, expect, vi } from 'vitest';
import {
  I18nService,
  ChromeTranslator,
  MachineTranslator,
  MachineTranslationStatus,
  LanguageDetectorPlugin,
  isLanguageDetector,
  normalizeLanguageTag,
  WebSpeechSynthesizer,
  detectNativeCapabilities
} from '../src/index';

const fast = { scheduler: { schedule: (task: () => void) => queueMicrotask(task) }, notifyDelayMs: 0 };
const tick = () => new Promise(resolve => setTimeout(resolve, 0));
const flush = async () => { for (let i = 0; i < 4; i++) await tick(); };

function fakeTranslator(status: MachineTranslationStatus = 'available', map: (t: string) => string = t => `[es] ${t}`) {
  const translate = vi.fn(async (text: string) => map(text));
  const translator: MachineTranslator = {
    availability: vi.fn(async () => status),
    prepare: vi.fn(async () => undefined),
    translate
  };
  return { translator, translate };
}

function service(translator: MachineTranslator, locale = 'es') {
  const i18n = new I18nService({ locale, fallbackLocale: 'en', defaultNamespace: 'common', machineTranslator: translator, autoTranslateOptions: fast });
  i18n.addTranslations('en', 'common', { hello: 'Hello {{name}}', bye: 'Goodbye' });
  return i18n;
}

describe('native machine translation', () => {
  it('translates keys missing in the active locale from the default language', async () => {
    const { translator } = fakeTranslator();
    const i18n = service(translator);
    const listener = vi.fn();
    i18n.subscribe(listener);

    expect(i18n.t('bye')).toBe('Goodbye');
    await flush();

    expect(i18n.t('bye')).toBe('[es] Goodbye');
    expect(i18n.isMachineTranslated('bye')).toBe(true);
    expect(listener).toHaveBeenCalled();
  });

  it('never overrides real translations', async () => {
    const { translator, translate } = fakeTranslator();
    const i18n = service(translator);
    i18n.addTranslations('es', 'common', { bye: 'Adiós' });
    i18n.t('bye');
    await flush();
    expect(i18n.t('bye')).toBe('Adiós');
    expect(translate).not.toHaveBeenCalled();
  });

  it('rejects translations that alter placeholders', async () => {
    const { translator } = fakeTranslator('available', () => 'Hola {{nombre}}');
    const i18n = service(translator);
    i18n.t('hello', { name: 'Ana' });
    await flush();
    expect(i18n.t('hello', { name: 'Ana' })).toBe('Hello Ana');
    expect(i18n.isMachineTranslated('hello')).toBe(false);
  });

  it('keeps placeholders intact and interpolates them', async () => {
    const { translator } = fakeTranslator('available', () => 'Hola {{name}}');
    const i18n = service(translator);
    i18n.t('hello', { name: 'Ana' });
    await flush();
    expect(i18n.t('hello', { name: 'Ana' })).toBe('Hola Ana');
  });

  it('does not translate when the model is not ready (needs a user gesture)', async () => {
    const { translator, translate } = fakeTranslator('downloadable');
    const i18n = service(translator);
    i18n.t('bye');
    await flush();
    expect(translate).not.toHaveBeenCalled();
    expect(await i18n.getMachineTranslationStatus()).toBe('downloadable');
  });

  it('prepares the pack and then translates pending keys', async () => {
    let status: MachineTranslationStatus = 'downloadable';
    const translator: MachineTranslator = {
      availability: async () => status,
      prepare: async () => { status = 'available'; },
      translate: async t => `[es] ${t}`
    };
    const i18n = service(translator);
    i18n.t('bye');
    await flush();
    await i18n.prepareMachineTranslation();
    i18n.t('bye');
    await flush();
    expect(i18n.t('bye')).toBe('[es] Goodbye');
  });

  it('refreshes availability after a status check during preparation', async () => {
    let status: MachineTranslationStatus = 'downloadable';
    let finish!: () => void;
    const translator: MachineTranslator = {
      availability: async () => status,
      prepare: () => new Promise<void>(resolve => { finish = () => { status = 'available'; resolve(); }; }),
      translate: async text => `[es] ${text}`
    };
    const i18n = service(translator);
    const preparation = i18n.prepareMachineTranslation();
    expect(await i18n.getMachineTranslationStatus()).toBe('downloading');
    finish();
    await preparation;
    expect(await i18n.getMachineTranslationStatus()).toBe('available');
    i18n.t('bye');
    await flush();
    expect(i18n.t('bye')).toBe('[es] Goodbye');
  });

  it('refreshes availability after preparation fails', async () => {
    let status: MachineTranslationStatus = 'downloadable';
    let fail!: () => void;
    const translator: MachineTranslator = {
      availability: async () => status,
      prepare: () => new Promise<void>((_, reject) => {
        fail = () => { status = 'unavailable'; reject(new Error('download failed')); };
      }),
      translate: async text => text
    };
    const i18n = service(translator);
    const preparation = i18n.prepareMachineTranslation();
    expect(await i18n.getMachineTranslationStatus()).toBe('downloading');
    fail();
    await expect(preparation).rejects.toThrow('download failed');
    expect(await i18n.getMachineTranslationStatus()).toBe('unavailable');
  });

  it('skips ICU plural messages and same-language locales', async () => {
    const { translator, translate } = fakeTranslator();
    const i18n = service(translator, 'en-GB');
    i18n.addTranslations('en', 'common', { plural: '{n, plural, one {# item} other {# items}}' });
    i18n.t('bye');
    i18n.t('plural');
    await flush();
    expect(translate).not.toHaveBeenCalled();
  });

  it('is inert without a fallback locale', () => {
    const { translator } = fakeTranslator();
    const i18n = new I18nService({ locale: 'es', machineTranslator: translator, autoTranslateOptions: fast });
    expect(i18n.t('x', 'Default')).toBe('Default');
  });

  it('waits for the real namespace to load before translating', async () => {
    const { translator, translate } = fakeTranslator();
    let resolveLoad!: (v: Record<string, string>) => void;
    const loader = { load: vi.fn(() => new Promise<Record<string, string>>(r => { resolveLoad = r; })) };
    const i18n = new I18nService({ locale: 'es', fallbackLocale: 'en', defaultNamespace: 'common', loader, machineTranslator: translator, autoTranslateOptions: fast });
    i18n.addTranslations('en', 'common', { bye: 'Goodbye' });

    i18n.t('bye');
    await flush();
    expect(translate).not.toHaveBeenCalled();

    resolveLoad({ bye: 'Adiós' });
    await flush();
    expect(i18n.t('bye')).toBe('Adiós');
    expect(translate).not.toHaveBeenCalled();
  });

  it('translates once the namespace turns out to have no file', async () => {
    const { translator } = fakeTranslator();
    const loader = { load: vi.fn(async () => null) };
    const i18n = new I18nService({ locale: 'es', fallbackLocale: 'en', defaultNamespace: 'common', loader, machineTranslator: translator, autoTranslateOptions: fast });
    i18n.addTranslations('en', 'common', { bye: 'Goodbye' });
    i18n.subscribe(() => i18n.t('bye')); // what a UI binding does
    i18n.t('bye');
    await flush();
    await flush();
    expect(i18n.t('bye')).toBe('[es] Goodbye');
  });
});

describe('language detection compatibility (WORKPLAN phase 17)', () => {
  const detector: LanguageDetectorPlugin = {
    metadata: { name: 'browser-language-detector', type: 'detector', version: '1.0.0' },
    config: {},
    detect: () => 'es-MX'
  };

  it('recognises detector plugins by contract', () => {
    expect(isLanguageDetector(detector)).toBe(true);
    expect(isLanguageDetector({ metadata: { name: 'x', type: 'processor', version: '1' }, config: {} })).toBe(false);
  });

  it('feeds a detected regional locale into native translation via setLocale', async () => {
    const calls: Array<[string, string]> = [];
    const translator: MachineTranslator = {
      availability: async (s, t) => (calls.push([s, t]), 'available'),
      prepare: async () => undefined,
      translate: async t => `[es-MX] ${t}`
    };
    const i18n = new I18nService({ locale: 'en', fallbackLocale: 'en', defaultNamespace: 'common', machineTranslator: translator, autoTranslateOptions: fast, plugins: [detector] });
    i18n.addTranslations('en', 'common', { bye: 'Goodbye' });
    await i18n.setLocale(detector.detect()!);
    i18n.t('bye');
    await flush();
    expect(calls[0]).toEqual(['en', 'es-MX']);
    expect(i18n.t('bye')).toBe('[es-MX] Goodbye');
  });

  it('rejects hostile locale values from untrusted detector sources', () => {
    expect(normalizeLanguageTag('es_mx')).toBe('es-MX');
    expect(normalizeLanguageTag('<script>')).toBeUndefined();
    expect(normalizeLanguageTag('x'.repeat(100))).toBeUndefined();
    expect(normalizeLanguageTag(42)).toBeUndefined();
  });
});

describe('ChromeTranslator adapter', () => {
  function factory(availability: (o: { sourceLanguage: string; targetLanguage: string }) => string) {
    const translate = vi.fn(async (t: string) => `T:${t}`);
    return {
      translate,
      api: {
        availability: vi.fn(async (o: { sourceLanguage: string; targetLanguage: string }) => availability(o)),
        create: vi.fn(async () => ({ translate }))
      }
    };
  }

  it('reports unsupported without the native API', async () => {
    const adapter = new ChromeTranslator(undefined);
    expect(await adapter.availability('en', 'es')).toBe('unsupported');
  });

  it('falls back to primary subtags when the regional pair is unavailable', async () => {
    const { api, translate } = factory(o => (o.targetLanguage === 'pt' ? 'available' : 'unavailable'));
    const adapter = new ChromeTranslator(api);
    expect(await adapter.translate('hi', 'en-US', 'pt-BR')).toBe('T:hi');
    expect(api.create).toHaveBeenCalledWith(expect.objectContaining({ sourceLanguage: 'en', targetLanguage: 'pt' }));
    await adapter.translate('again', 'en-US', 'pt-BR');
    expect(api.create).toHaveBeenCalledTimes(1);
    expect(translate).toHaveBeenCalledTimes(2);
  });

  it('refuses to translate when not available and rejects invalid tags', async () => {
    const { api } = factory(() => 'downloadable');
    const adapter = new ChromeTranslator(api);
    await expect(adapter.translate('hi', 'en', 'es')).rejects.toThrow(/downloadable/);
    expect(await adapter.availability('en', '<bad>')).toBe('unavailable');
    expect(api.create).not.toHaveBeenCalled();
  });
});

describe('capability detection', () => {
  it('reports nothing in a non-browser runtime', () => {
    expect(detectNativeCapabilities()).toEqual({ translator: false, speech: false });
    expect(new WebSpeechSynthesizer().isSupported()).toBe(false);
  });
});
