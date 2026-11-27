import { Locale, Namespace, Key } from '../domain/types';
import { Logger } from '../domain/Logger';
import { MachineTranslator, MachineTranslationStatus } from '../domain/MachineTranslation';
import { isSameLanguage, normalizeLanguageTag } from '../domain/LanguageTag';
import { DEFAULT_MAX_TEXT_LENGTH, isTranslatableText, preservesPlaceholders } from '../domain/TranslationSafety';

export interface MachineTranslationRequest {
  /** Locale that lacks the translation */
  locale: Locale;
  namespace: Namespace;
  key: Key;
  /** Text in the source (default) language */
  text: string;
  /** Source (default) language */
  source: Locale;
}

export interface MachineTranslationOptions {
  maxTextLength?: number;
  logger?: Logger;
  onTranslated: (request: MachineTranslationRequest, translated: string) => void;
}

/**
 * Fills translations missing in the active locale by translating the default
 * language text with a `MachineTranslator`. Never throws into `t()`.
 */
export class MachineTranslationService {
  private pending = new Set<string>();
  private failed = new Set<string>();
  private statuses = new Map<string, Promise<MachineTranslationStatus>>();

  constructor(
    private readonly translator: MachineTranslator,
    private readonly options: MachineTranslationOptions
  ) {}

  private pairId(source: Locale, target: Locale): string {
    return `${source}>${target}`;
  }

  status(source: Locale, target: Locale): Promise<MachineTranslationStatus> {
    const id = this.pairId(source, target);
    let status = this.statuses.get(id);
    if (!status) {
      status = this.translator.availability(source, target).catch((): MachineTranslationStatus => 'unavailable');
      this.statuses.set(id, status);
    }
    return status;
  }

  async prepare(source: Locale, target: Locale, onProgress?: (ratio: number) => void): Promise<void> {
    this.statuses.delete(this.pairId(source, target));
    await this.translator.prepare(source, target, onProgress);
    this.failed.clear();
  }

  request(request: MachineTranslationRequest): void {
    const { locale, source, text, namespace, key } = request;
    if (!normalizeLanguageTag(locale) || !normalizeLanguageTag(source) || isSameLanguage(locale, source)) return;
    if (!isTranslatableText(text, this.options.maxTextLength ?? DEFAULT_MAX_TEXT_LENGTH)) return;

    const id = `${locale}:${namespace}:${key}`;
    if (this.pending.has(id) || this.failed.has(id)) return;
    this.pending.add(id);

    this.run(request).catch(error => {
      this.failed.add(id);
      this.options.logger?.debug(`Machine translation skipped for ${id}: ${(error as Error).message}`);
    }).finally(() => this.pending.delete(id));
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
