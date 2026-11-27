/**
 * 🥯 i18n-bakery - Native translation & speech ports (Domain Layer)
 *
 * Ports for browser-provided capabilities (Chromium Translator API, Web
 * Speech / chrome.tts). Core depends on these interfaces only.
 */

import { Locale } from './types';

/**
 * - `unsupported`: the engine does not expose the API (hide any UI).
 * - `unavailable`: the API exists but cannot handle this language pair.
 * - `downloadable` / `downloading`: model needs a user gesture to be fetched.
 * - `available`: ready to translate without user interaction.
 */
export type MachineTranslationStatus =
  | 'unsupported'
  | 'unavailable'
  | 'downloadable'
  | 'downloading'
  | 'available';

export interface MachineTranslator {
  availability(source: Locale, target: Locale): Promise<MachineTranslationStatus>;
  /**
   * Downloads the language pack. Must be called from a user gesture.
   */
  prepare(source: Locale, target: Locale, onProgress?: (ratio: number) => void): Promise<void>;
  translate(text: string, source: Locale, target: Locale): Promise<string>;
}

export interface SpeechOptions {
  locale: Locale;
  rate?: number;
}

export interface SpeechSynthesizer {
  isSupported(): boolean;
  speak(text: string, options: SpeechOptions): Promise<void>;
  cancel(): void;
}

export interface NativeCapabilities {
  translator: boolean;
  speech: boolean;
}
