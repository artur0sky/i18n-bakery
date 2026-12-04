import { Locale, Namespace, Key, TaskScheduler } from '../domain/types';
import { Logger } from '../domain/Logger';
import { MachineTranslator, MachineTranslationStatus } from '../domain/MachineTranslation';
import { isSameLanguage, normalizeLanguageTag } from '../domain/LanguageTag';
import { DEFAULT_MAX_TEXT_LENGTH, isTranslatableText, preservesPlaceholders } from '../domain/TranslationSafety';

export interface MachineTranslationRequest {
  /** Locale that lacks the translation */
  locale: Locale;
  namespace: Namespace;
  key: Key;
  /** Text in the source language */
  text: string;
  /** Source language */
  source: Locale;
}

export interface MachineTranslationOptions {
  maxTextLength?: number;
  maxQueue?: number;
  scheduler?: TaskScheduler;
  logger?: Logger;
  onTranslated: (request: MachineTranslationRequest, translated: string) => void;
}

/**
 * Lazy scheduler: work runs in browser idle time, falling back to a macrotask,
 * so translating never competes with rendering or input handling.
 */
export class IdleTaskScheduler implements TaskScheduler {
  schedule(task: () => void): void {
    const idle = (globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (typeof idle === 'function') idle(task, { timeout: 1000 });
    else setTimeout(task, 0);
  }
}

/**
 * Fills texts missing in the active locale by translating source-language text
 * with a `MachineTranslator`. Requests are queued and processed one at a time,
 * each in its own idle slot. Never throws into `t()`.
 */
export class MachineTranslationService {
  private pending = new Set<string>();
  private failed = new Set<string>();
  private queue: MachineTranslationRequest[] = [];
  private draining = false;
  private statuses = new Map<string, Promise<MachineTranslationStatus>>();
  private preparations = new Map<string, number>();
  private readonly scheduler: TaskScheduler;

  constructor(
    private readonly translator: MachineTranslator,
    private readonly options: MachineTranslationOptions
  ) {
    this.scheduler = options.scheduler ?? new IdleTaskScheduler();
  }

  private pairId(source: Locale, target: Locale): string {
    return `${source}>${target}`;
  }

  status(source: Locale, target: Locale): Promise<MachineTranslationStatus> {
    const id = this.pairId(source, target);
    if (this.preparations.has(id)) return Promise.resolve('downloading');
    let status = this.statuses.get(id);
    if (!status) {
      status = this.translator.availability(source, target).catch((): MachineTranslationStatus => 'unavailable');
      this.statuses.set(id, status);
    }
    return status;
  }

  async prepare(source: Locale, target: Locale, onProgress?: (ratio: number) => void): Promise<void> {
    const id = this.pairId(source, target);
    this.statuses.delete(id);
    this.preparations.set(id, (this.preparations.get(id) ?? 0) + 1);
    try {
      await this.translator.prepare(source, target, onProgress);
      this.failed.clear();
    } finally {
      const remaining = this.preparations.get(id)! - 1;
      if (remaining > 0) this.preparations.set(id, remaining);
      else this.preparations.delete(id);
      this.statuses.delete(id);
    }
  }

  request(request: MachineTranslationRequest): void {
    const { locale, source, text, namespace, key } = request;
    if (!normalizeLanguageTag(locale) || !normalizeLanguageTag(source) || isSameLanguage(locale, source)) return;
    if (!isTranslatableText(text, this.options.maxTextLength ?? DEFAULT_MAX_TEXT_LENGTH)) return;

    const id = `${locale}:${namespace}:${key}:${text}`;
    if (this.pending.has(id) || this.failed.has(id)) return;
    if (this.queue.length >= (this.options.maxQueue ?? 500)) return;

    this.pending.add(id);
    this.queue.push(request);
    this.startDraining();
  }

  private startDraining(): void {
    if (this.draining) return;
    this.draining = true;
    this.scheduler.schedule(() => void this.next());
  }

  private async next(): Promise<void> {
    const request = this.queue.shift();
    if (!request) {
      this.draining = false;
      return;
    }
    const id = `${request.locale}:${request.namespace}:${request.key}:${request.text}`;
    try {
      await this.run(request);
    } catch (error) {
      this.failed.add(id);
      this.options.logger?.debug(`Machine translation skipped for ${id}: ${(error as Error).message}`);
    } finally {
      this.pending.delete(id);
    }
    // Yield between items so other work gets its turn.
    this.scheduler.schedule(() => void this.next());
  }

  private async run(request: MachineTranslationRequest): Promise<void> {
    if ((await this.status(request.source, request.locale)) !== 'available') {
      throw new Error('translator not ready');
    }
    const translated = await this.translator.translate(request.text, request.source, request.locale);
    if (!translated.trim() || !preservesPlaceholders(request.text, translated)) {
      throw new Error('translation rejected: placeholders were altered');
    }
    this.options.onTranslated(request, translated);
  }
}
