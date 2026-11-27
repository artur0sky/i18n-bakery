import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createSpeechSynthesizer, detectNativeCapabilities, MachineTranslationStatus } from '@i18n-bakery/core';
import { useI18n } from './I18nProvider';

/**
 * Native translation readiness for default language → active locale.
 * `prepare()` downloads the language pack and must be called from a user gesture.
 */
export function useMachineTranslation() {
  const { i18n, locale } = useI18n();
  const [status, setStatus] = useState<MachineTranslationStatus>('unsupported');
  const [progress, setProgress] = useState<number | null>(null);
  const active = useRef(true);

  const refresh = useCallback(() => {
    i18n.getMachineTranslationStatus().then(next => active.current && setStatus(next));
  }, [i18n]);

  useEffect(() => {
    active.current = true;
    refresh();
    return () => { active.current = false; };
  }, [refresh, locale]);

  const prepare = useCallback(async () => {
    setProgress(0);
    try {
      await i18n.prepareMachineTranslation(ratio => active.current && setProgress(ratio));
    } finally {
      if (active.current) setProgress(null);
      refresh();
    }
  }, [i18n, refresh]);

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
