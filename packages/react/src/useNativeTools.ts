import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createSpeechSynthesizer, detectNativeCapabilities, MachineTranslationStatus } from '@i18n-bakery/core';
import { useI18n } from './I18nProvider';

/**
 * Native translation readiness for default language → active locale.
 * `prepare()` downloads the language pack and must be called from a user gesture.
 */
export function useMachineTranslation() {
  const { i18n, locale } = useI18n();
  const [readiness, setReadiness] = useState<{ locale: string; status: MachineTranslationStatus }>({ locale, status: 'unsupported' });
  const [preparation, setPreparation] = useState<{ locale: string; progress: number } | null>(null);
  const active = useRef(true);
  const requestId = useRef(0);
  const currentLocale = useRef(locale);
  currentLocale.current = locale;

  const refresh = useCallback(() => {
    if (currentLocale.current !== locale) return;
    const id = ++requestId.current;
    void i18n.getMachineTranslationStatus().then(next => {
      if (active.current && id === requestId.current && currentLocale.current === locale) {
        setReadiness({ locale, status: next });
      }
    });
  }, [i18n, locale]);

  useEffect(() => {
    active.current = true;
    refresh();
    const unsubscribe = i18n.subscribe(refresh);
    return () => {
      active.current = false;
      requestId.current++;
      unsubscribe();
    };
  }, [i18n, refresh]);

  const prepare = useCallback(async () => {
    setPreparation({ locale, progress: 0 });
    try {
      await i18n.prepareMachineTranslation(ratio => {
        if (active.current && currentLocale.current === locale) setPreparation({ locale, progress: ratio });
      });
    } finally {
      if (active.current) setPreparation(current => current?.locale === locale ? null : current);
      refresh();
    }
  }, [i18n, locale, refresh]);

  const status = readiness.locale === locale ? readiness.status : 'unsupported';
  const progress = preparation?.locale === locale ? preparation.progress : null;
  return { status, progress, prepare, supported: status !== 'unsupported' && status !== 'unavailable' };
}

/**
 * Text-to-speech through chrome.tts (extensions) or the Web Speech API.
 * `supported` is false on the server and on engines without speech.
 */
export function useSpeech() {
  const { locale } = useI18n();
  const synthesizer = useMemo(() => createSpeechSynthesizer(), []);
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setSupported(detectNativeCapabilities().speech);
    return () => synthesizer.cancel();
  }, [synthesizer]);

  const speak = useCallback(async (text: string, speechLocale: string = locale) => {
    setSpeaking(true);
    try {
      await synthesizer.speak(text, { locale: speechLocale });
    } finally {
      setSpeaking(false);
    }
  }, [synthesizer, locale]);

  const cancel = useCallback(() => {
    synthesizer.cancel();
    setSpeaking(false);
  }, [synthesizer]);

  return { supported, speaking, speak, cancel };
}
