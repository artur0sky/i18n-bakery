import { Locale } from '../domain/types';
import { MachineTranslator, MachineTranslationStatus } from '../domain/MachineTranslation';
import { normalizeLanguageTag, primaryLanguage } from '../domain/LanguageTag';

interface NativeTranslator {
  translate(text: string): Promise<string>;
  destroy?(): void;
}

interface NativeTranslatorFactory {
  availability(options: { sourceLanguage: string; targetLanguage: string }): Promise<string>;
  create(options: {
    sourceLanguage: string;
    targetLanguage: string;
    monitor?: (monitor: EventTarget) => void;
  }): Promise<NativeTranslator>;
}

type Pair = { source: string; target: string };

const STATUSES: ReadonlySet<string> = new Set(['unavailable', 'downloadable', 'downloading', 'available']);

/**
 * Adapter over the Chromium on-device Translator API (`self.Translator`).
 * https://developer.chrome.com/docs/ai/translator-api
 */
export class ChromeTranslator implements MachineTranslator {
  private instances = new Map<string, Promise<NativeTranslator>>();
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly factory: NativeTranslatorFactory | undefined = ChromeTranslator.nativeFactory()) {}

  static nativeFactory(): NativeTranslatorFactory | undefined {
    const candidate = (globalThis as { Translator?: NativeTranslatorFactory }).Translator;
    return candidate && typeof candidate.availability === 'function' && typeof candidate.create === 'function'
      ? candidate
      : undefined;
  }

  static isSupported(): boolean {
    return ChromeTranslator.nativeFactory() !== undefined;
  }

  /**
   * Full tags first (`pt-BR`), then primary subtags (`pt`).
   */
  private candidates(source: Locale, target: Locale): Pair[] | undefined {
    const s = normalizeLanguageTag(source);
    const t = normalizeLanguageTag(target);
    if (!s || !t) return undefined;
    const pairs: Pair[] = [{ source: s, target: t }, { source: primaryLanguage(s), target: primaryLanguage(t) }];
    return pairs.filter((p, i) => pairs.findIndex(q => q.source === p.source && q.target === p.target) === i);
  }

  private async resolve(source: Locale, target: Locale): Promise<{ pair: Pair; status: MachineTranslationStatus }> {
    const pairs = this.candidates(source, target);
    if (!this.factory) return { pair: { source, target }, status: 'unsupported' };
    if (!pairs) return { pair: { source, target }, status: 'unavailable' };

    let last: { pair: Pair; status: MachineTranslationStatus } = { pair: pairs[0], status: 'unavailable' };
    for (const pair of pairs) {
      let raw: string;
      try {
        raw = await this.factory.availability({ sourceLanguage: pair.source, targetLanguage: pair.target });
      } catch {
        continue;
      }
      const status = (STATUSES.has(raw) ? raw : 'unavailable') as MachineTranslationStatus;
      if (status !== 'unavailable') return { pair, status };
      last = { pair, status };
    }
    return last;
  }

  async availability(source: Locale, target: Locale): Promise<MachineTranslationStatus> {
    return (await this.resolve(source, target)).status;
  }

  private instance(pair: Pair, onProgress?: (ratio: number) => void): Promise<NativeTranslator> {
    const id = `${pair.source}>${pair.target}`;
    const cached = this.instances.get(id);
    if (cached) return cached;

    const created = this.factory!.create({
      sourceLanguage: pair.source,
      targetLanguage: pair.target,
      monitor: monitor => {
        monitor.addEventListener('downloadprogress', event => {
          const { loaded } = event as Event & { loaded?: number };
          if (typeof loaded === 'number') onProgress?.(loaded);
        });
      }
    });
    this.instances.set(id, created);
    created.catch(() => this.instances.delete(id));
    return created;
  }

  async prepare(source: Locale, target: Locale, onProgress?: (ratio: number) => void): Promise<void> {
    const { pair, status } = await this.resolve(source, target);
    if (status === 'unsupported' || status === 'unavailable') {
      throw new Error(`[i18n-bakery] Native translation is not available for ${source} → ${target}`);
    }
    await this.instance(pair, onProgress);
  }

  translate(text: string, source: Locale, target: Locale): Promise<string> {
    // The native translator handles one request at a time per page; keep them ordered.
    const run = this.queue.then(async () => {
      const { pair, status } = await this.resolve(source, target);
      if (status !== 'available') {
        throw new Error(`[i18n-bakery] Native translator is ${status} for ${source} → ${target}`);
      }
      const translator = await this.instance(pair);
      const output = await translator.translate(text);
      if (typeof output !== 'string') throw new Error('[i18n-bakery] Native translator returned a non-text result');
      return output;
    });
    this.queue = run.catch(() => undefined);
    return run;
  }
}
