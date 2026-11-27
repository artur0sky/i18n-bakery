/**
 * 🥯 i18n-bakery - Language tag helpers (Domain Layer)
 *
 * Locales can come from untrusted places (query string, cookie, storage,
 * navigator). Everything that reaches a native browser API goes through here.
 */

const MAX_TAG_LENGTH = 35;

/**
 * Returns the canonical BCP 47 form of a tag, or undefined when it is invalid.
 */
export function normalizeLanguageTag(tag: unknown): string | undefined {
  if (typeof tag !== 'string') return undefined;
  const trimmed = tag.trim();
  if (!trimmed || trimmed.length > MAX_TAG_LENGTH) return undefined;
  try {
    return Intl.getCanonicalLocales(trimmed.replace(/_/g, '-'))[0];
  } catch {
    return undefined;
  }
}

/**
 * Primary language subtag (`es-MX` → `es`).
 */
export function primaryLanguage(tag: string): string {
  return tag.split('-')[0].toLowerCase();
}

/**
 * True when both tags share the same primary language (`en-US` and `en-GB`).
 */
export function isSameLanguage(a: string, b: string): boolean {
  return primaryLanguage(a) === primaryLanguage(b);
}
