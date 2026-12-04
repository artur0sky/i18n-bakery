import { describe, it, expect, beforeEach, vi } from 'vitest';
import { I18nService, initI18n, t, addTranslations, setLocale } from '../src/index';

describe('i18n-bakery core', () => {
  beforeEach(() => {
    // Reset state if needed, but for now we just re-init
    initI18n({
      locale: 'en',
      fallbackLocale: 'es',
      defaultNamespace: 'common',
    });
  });

  it('should translate simple keys', () => {
    addTranslations('en', 'common', { hello: 'Hello World' });
    expect(t('common:hello')).toBe('Hello World');
  });

  it('should use fallback locale', () => {
    addTranslations('es', 'common', { hello: 'Hola Mundo' });
    // 'en' does not have 'hello'
    expect(t('common:hello')).toBe('Hola Mundo');
  });

  it('loads the fallback namespace when the active locale is missing a key', async () => {
    const load = vi.fn(async (locale: string) => (
      locale === 'en' ? { hello: 'Hello from fallback' } : {}
    ));
    const i18n = new I18nService({
      locale: 'es',
      fallbackLocale: 'en',
      defaultNamespace: 'common',
      loader: { load },
    });

    expect(i18n.t('hello')).toBe('hello');
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(i18n.t('hello')).toBe('Hello from fallback');
    expect(load).toHaveBeenCalledWith('en', 'common');
  });

  it('loads the active namespace even when a fallback translation is already cached', async () => {
    const load = vi.fn(async (locale: string) => (
      locale === 'es' ? { hello: 'Hola', items_plural: '{{count}} artículos' } : null
    ));
    const i18n = new I18nService({
      locale: 'es',
      fallbackLocale: 'en',
      defaultNamespace: 'common',
      loader: { load },
    });
    i18n.addTranslations('en', 'common', { hello: 'Hello', items_plural: '{{count}} items' });

    expect(i18n.t('hello')).toBe('Hello');
    expect(i18n.t('items', { count: 2 })).toBe('2 items');
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(i18n.t('hello')).toBe('Hola');
    expect(i18n.t('items', { count: 2 })).toBe('2 artículos');
    expect(load).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledWith('es', 'common');
  });

  it('should return default text if key missing', () => {
    expect(t('common:missing', 'Default Text')).toBe('Default Text');
  });

  it('should return key if no default text', () => {
    expect(t('common:missing')).toBe('common:missing');
  });

  it('should interpolate variables', () => {
    addTranslations('en', 'common', { welcome: 'Welcome {{name}}' });
    expect(t('common:welcome', '', { name: 'Arturo' })).toBe('Welcome Arturo');
  });

  it('should handle nested keys', () => {
    addTranslations('en', 'home', { title: 'Home Page' });
    expect(t('home:title')).toBe('Home Page');
  });
  
  it('should handle deep object interpolation', () => {
      addTranslations('en', 'profile', { user: 'User: {{user.details.name}}' });
      expect(t('profile:user', '', { user: { details: { name: 'John' } } })).toBe('User: John');
  });
});
