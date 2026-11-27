import { Locale } from '../domain/types';
import { SpeechOptions, SpeechSynthesizer } from '../domain/MachineTranslation';
import { normalizeLanguageTag } from '../domain/LanguageTag';

const MAX_SPEECH_LENGTH = 5000;

interface ChromeTtsApi {
  speak(text: string, options: { lang?: string; rate?: number; onEvent?: (event: { type: string; errorMessage?: string }) => void }): void;
  stop(): void;
}

function chromeTts(): ChromeTtsApi | undefined {
  const tts = (globalThis as { chrome?: { tts?: ChromeTtsApi } }).chrome?.tts;
  return tts && typeof tts.speak === 'function' ? tts : undefined;
}

function webSpeech(): SpeechSynthesis | undefined {
  const synth = (globalThis as { speechSynthesis?: SpeechSynthesis }).speechSynthesis;
  return synth && typeof globalThis.SpeechSynthesisUtterance === 'function' ? synth : undefined;
}

function sanitize(text: string, locale: Locale, rate?: number) {
  const lang = normalizeLanguageTag(locale);
  if (!lang) throw new Error(`[i18n-bakery] Invalid locale for speech: ${String(locale)}`);
  if (!text.trim()) throw new Error('[i18n-bakery] Nothing to speak');
  const safeRate = typeof rate === 'number' && Number.isFinite(rate) ? Math.min(2, Math.max(0.5, rate)) : undefined;
  return { lang, text: text.slice(0, MAX_SPEECH_LENGTH), rate: safeRate };
}

/**
 * Speaks text with the Web Speech API (every Chromium page).
 */
export class WebSpeechSynthesizer implements SpeechSynthesizer {
  isSupported(): boolean {
    return webSpeech() !== undefined;
  }

  speak(text: string, options: SpeechOptions): Promise<void> {
    const synth = webSpeech();
    if (!synth) return Promise.reject(new Error('[i18n-bakery] Speech synthesis is not supported'));
    const { lang, text: safeText, rate } = sanitize(text, options.locale, options.rate);

    return new Promise<void>((resolve, reject) => {
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(safeText);
      utterance.lang = lang;
      if (rate) utterance.rate = rate;
      utterance.onend = () => resolve();
      utterance.onerror = event => {
        // Cancelling a previous utterance is not a failure for the caller.
        if (event.error === 'canceled' || event.error === 'interrupted') resolve();
        else reject(new Error(`[i18n-bakery] Speech failed: ${event.error}`));
      };
      synth.speak(utterance);
    });
  }

  cancel(): void {
    webSpeech()?.cancel();
  }
}

/**
 * Speaks text with `chrome.tts`, which only exists inside Chrome extensions
 * that declare the `tts` permission. https://developer.chrome.com/docs/extensions/reference/api/tts
 */
export class ChromeTtsSynthesizer implements SpeechSynthesizer {
  isSupported(): boolean {
    return chromeTts() !== undefined;
  }

  speak(text: string, options: SpeechOptions): Promise<void> {
    const tts = chromeTts();
    if (!tts) return Promise.reject(new Error('[i18n-bakery] chrome.tts is not available'));
    const { lang, text: safeText, rate } = sanitize(text, options.locale, options.rate);

    return new Promise<void>((resolve, reject) => {
      tts.speak(safeText, {
        lang,
        rate,
        onEvent: event => {
          if (event.type === 'end' || event.type === 'interrupted' || event.type === 'cancelled') resolve();
          else if (event.type === 'error') reject(new Error(`[i18n-bakery] Speech failed: ${event.errorMessage ?? 'unknown'}`));
        }
      });
    });
  }

  cancel(): void {
    chromeTts()?.stop();
  }
}

/**
 * Picks the best available engine: chrome.tts in extensions, Web Speech elsewhere.
 */
export function createSpeechSynthesizer(): SpeechSynthesizer {
  const extension = new ChromeTtsSynthesizer();
  return extension.isSupported() ? extension : new WebSpeechSynthesizer();
}
