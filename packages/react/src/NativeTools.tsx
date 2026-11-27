import React from 'react';
import { useMachineTranslation, useSpeech } from './useNativeTools';
import { useI18n } from './I18nProvider';

export interface SpeakButtonProps {
  /** Plain text to read aloud (never rendered as HTML). */
  text: string;
  /** Defaults to the active locale. */
  locale?: string;
  label?: string;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Renders nothing when the browser has no speech engine.
 */
export const SpeakButton: React.FC<SpeakButtonProps> = ({ text, locale, label = 'Listen', children, className }) => {
  const { supported, speaking, speak, cancel } = useSpeech();
  if (!supported) return null;

  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      aria-pressed={speaking}
      onClick={() => (speaking ? cancel() : speak(text, locale).catch(() => undefined))}
    >
      {children ?? label}
    </button>
  );
};

export interface TranslationPackButtonProps {
  label?: string;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Offers the one-time on-device language pack download. Renders nothing unless
 * the browser supports the Translator API and the pack still needs a user gesture.
 */
export const TranslationPackButton: React.FC<TranslationPackButtonProps> = ({ label = 'Enable on-device translation', children, className }) => {
  const { locale } = useI18n();
  const { status, progress, prepare } = useMachineTranslation();
  if (status !== 'downloadable' && status !== 'downloading') return null;

  const busy = status === 'downloading' || progress !== null;
  return (
    <button
      type="button"
      className={className}
      lang={locale}
      disabled={busy}
      aria-busy={busy}
      onClick={() => prepare().catch(() => undefined)}
    >
      {children ?? label}
      {progress !== null ? ` (${Math.round(progress * 100)}%)` : ''}
    </button>
  );
};
