import React from 'react';
import { useMachineTranslation, useSpeech } from './useNativeTools';
import { useI18n } from './I18nProvider';

export interface SpeakButtonProps {
  /** Plain text to read aloud (never rendered as HTML). Ignored when `i18nKey` is set. */
  text?: string;
  /** Translation key to read; the button follows the `speechable` flags for it. */
  i18nKey?: string;
  /** Default text for `i18nKey`. */
  defaultText?: string;
  /** Per-text override of the global `speechable` flag. */
  speechable?: boolean;
  /** Defaults to the active locale. */
  locale?: string;
  label?: string;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Renders nothing when the browser has no speech engine, or when `i18nKey`
 * is not speechable (global flag + per-text override).
 */
export const SpeakButton: React.FC<SpeakButtonProps> = ({ text, i18nKey, defaultText, speechable, locale, label = 'Listen', children, className }) => {
  const { i18n } = useI18n();
  const { supported, speaking, speak, cancel } = useSpeech();
  if (!supported) return null;
  if (i18nKey !== undefined && !i18n.isSpeechable(i18nKey, speechable)) return null;
  const content = i18nKey !== undefined ? i18n.t(i18nKey, defaultText ?? i18nKey) : text ?? '';
  if (!content) return null;

  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      aria-pressed={speaking}
      onClick={() => (speaking ? cancel() : speak(content, locale).catch(() => undefined))}
    >
      {children ?? label}
    </button>
  );
};

export interface TranslationPackButtonProps {
  label?: string;
  /** Localized message shown when preparation fails. */
  errorMessage?: string;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Offers the one-time on-device language pack download. Renders nothing unless
 * the browser supports the Translator API and the pack still needs a user gesture.
 */
export const TranslationPackButton: React.FC<TranslationPackButtonProps> = ({ label = 'Enable on-device translation', errorMessage = 'Unable to prepare on-device translation. Please try again.', children, className }) => {
  const { i18n, locale } = useI18n();
  const { status, progress, prepare } = useMachineTranslation();
  const [errorLocale, setErrorLocale] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (status === 'available') setErrorLocale(null);
  }, [status]);
  const canPrepare = status === 'downloadable' || status === 'downloading';
  if (!canPrepare && errorLocale !== locale) return null;

  const busy = status === 'downloading' || progress !== null;
  return (
    <>
      {canPrepare && (
        <button
          type="button"
          className={className}
          lang={locale}
          disabled={busy}
          aria-busy={busy}
          onClick={() => {
            setErrorLocale(null);
            void prepare().catch(error => {
              i18n.getLogger().error('[i18n-bakery] Unable to prepare on-device translation', error);
              setErrorLocale(locale);
            });
          }}
        >
          {children ?? label}
          {progress !== null ? ` (${Math.round(progress * 100)}%)` : ''}
        </button>
      )}
      {errorLocale === locale && <span role="alert">{errorMessage}</span>}
    </>
  );
};
