import { describe, it, expect, vi } from 'vitest';
import { I18nService, MachineTranslator, IdleTaskScheduler } from '../src/index';

const fast = { scheduler: { schedule: (task: () => void) => queueMicrotask(task) }, notifyDelayMs: 0 };
const tick = () => new Promise(resolve => setTimeout(resolve, 0));
const flush = async () => { for (let i = 0; i < 5; i++) await tick(); };

function translator() {
  const translate = vi.fn(async (text: string) => `[es] ${text}`);
  const impl: MachineTranslator = { availability: async () => 'available', prepare: async () => undefined, translate };
  return { impl, translate };
}

function build(extra: Record<string, unknown> = {}) {
  const { impl, translate } = translator();
  const i18n = new I18nService({ locale: 'es', fallbackLocale: 'en', defaultNamespace: 'c', machineTranslator: impl, autoTranslateOptions: fast, ...extra });
  i18n.addTranslations('en', 'c', { known: 'Known text' });
  return { i18n, translate };
}

describe('autoTranslate flags', () => {
  it('global true translates, per-text false opts out', async () => {
    const { i18n, translate } = build();
    i18n.t('known', { autoTranslate: false });
    await flush();
    expect(translate).not.toHaveBeenCalled();
    i18n.t('known');
    await flush();
    expect(i18n.t('known')).toBe('[es] Known text');
  });

  it('global false skips, per-text true is respected', async () => {
    const { i18n, translate } = build({ autoTranslate: false });
    i18n.t('known');
    await flush();
    expect(translate).not.toHaveBeenCalled();
    i18n.t('known', { autoTranslate: true });
    await flush();
    expect(i18n.t('known')).toBe('[es] Known text');
  });
});

describe('default text translation', () => {
  it('translates the default text passed to t() when nothing else exists', async () => {
    const { i18n } = build();
    expect(i18n.t('new.key', 'Fresh default')).toBe('Fresh default');
    await flush();
    expect(i18n.t('new.key', 'Fresh default')).toBe('[es] Fresh default');
    expect(i18n.isMachineTranslated('new.key')).toBe(true);
  });

  it('can be disabled while autoTranslate stays on', async () => {
    const { i18n, translate } = build({ autoTranslateOptions: { ...fast, translateDefaultText: false } });
    i18n.t('new.key', 'Fresh default');
    i18n.t('known'); // fallback translation still works
    await flush();
    expect(i18n.t('new.key', 'Fresh default')).toBe('Fresh default');
    expect(i18n.t('known')).toBe('[es] Known text');
    expect(translate).toHaveBeenCalledTimes(1);
  });

  it('per-text autoTranslate:false keeps the default untouched', async () => {
    const { i18n, translate } = build();
    i18n.t('new.key', 'Fresh default', { autoTranslate: false });
    await flush();
    expect(translate).not.toHaveBeenCalled();
  });

  it('uses sourceLocale when there is no fallbackLocale', async () => {
    const { impl } = translator();
    const i18n = new I18nService({ locale: 'es', machineTranslator: impl, autoTranslateOptions: { ...fast, sourceLocale: 'en' } });
    i18n.t('hello', 'Hello');
    await flush();
    expect(i18n.t('hello', 'Hello')).toBe('[es] Hello');
  });

  it('replaces a default text that saveMissing stored as a placeholder', async () => {
    const saver = { save: vi.fn(async () => undefined) };
    const { i18n } = build({ saveMissing: true, saver });
    i18n.t('new.key', 'Saved default');
    await flush();
    expect(i18n.t('new.key', 'Saved default')).toBe('[es] Saved default');
    expect(saver.save).toHaveBeenCalledWith('es', 'c', 'new.key', 'Saved default');
  });
});

describe('speechable flag', () => {
  it('defaults to false and follows per-text marks in both directions', () => {
    const off = build().i18n;
    expect(off.isSpeechable('known')).toBe(false);
    off.t('known', { speechable: true });
    expect(off.isSpeechable('known')).toBe(true);

    const on = build({ speechable: true }).i18n;
    expect(on.isSpeechable('known')).toBe(true);
    on.t('known', { speechable: false });
    expect(on.isSpeechable('known')).toBe(false);
    expect(on.isSpeechable('known', true)).toBe(true);
  });
});

describe('lazy and non-blocking processing', () => {
  it('never translates synchronously inside t()', () => {
    const { i18n, translate } = build();
    i18n.t('known');
    expect(translate).not.toHaveBeenCalled();
  });

  it('processes one translation per scheduled slot and yields in between', async () => {
    const slots: Array<() => void> = [];
    const { i18n, translate } = build({ autoTranslateOptions: { scheduler: { schedule: (t: () => void) => slots.push(t) }, notifyDelayMs: 0 } });
    i18n.addTranslations('en', 'c', { a: 'A', b: 'B' });
    i18n.t('a'); i18n.t('b');
    expect(slots).toHaveLength(1);
    slots.shift()!();
    await flush();
    expect(translate).toHaveBeenCalledTimes(1);
    expect(slots).toHaveLength(1); // next item waits for its own slot
  });

  it('coalesces notifications of many finished translations', async () => {
    const { i18n } = build({ autoTranslateOptions: { scheduler: fast.scheduler, notifyDelayMs: 20 } });
    i18n.addTranslations('en', 'c', { a: 'A', b: 'B', c: 'C' });
    const listener = vi.fn();
    i18n.subscribe(listener);
    ['a', 'b', 'c'].forEach(k => i18n.t(k));
    await new Promise(r => setTimeout(r, 60));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('bounds the queue', async () => {
    const { i18n, translate } = build({ autoTranslateOptions: { ...fast, maxQueue: 2 } });
    i18n.addTranslations('en', 'c', { a: 'A', b: 'B', c: 'C', d: 'D' });
    ['a', 'b', 'c', 'd'].forEach(k => i18n.t(k));
    await flush();
    expect(translate).toHaveBeenCalledTimes(2);
  });

  it('falls back to a macrotask scheduler without requestIdleCallback', async () => {
    const task = vi.fn();
    new IdleTaskScheduler().schedule(task);
    expect(task).not.toHaveBeenCalled();
    await tick();
    expect(task).toHaveBeenCalled();
  });
});
