import { NativeCapabilities } from '../domain/MachineTranslation';
import { ChromeTranslator } from '../adapters/ChromeTranslator';
import { createSpeechSynthesizer } from '../adapters/BrowserSpeechSynthesizer';

/**
 * Synchronous feature detection used to decide whether native-tool UI is shown.
 * Safe in SSR/Node: absent globals simply report `false`.
 */
export function detectNativeCapabilities(): NativeCapabilities {
  return {
    translator: ChromeTranslator.isSupported(),
    speech: createSpeechSynthesizer().isSupported()
  };
}
