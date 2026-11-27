/**
 * 🥯 i18n-bakery - Machine translation safety (Domain Layer)
 *
 * Machine output is untrusted: it must keep the exact interpolation
 * placeholders of the source text and must not introduce new ones.
 */

export const DEFAULT_MAX_TEXT_LENGTH = 2000;

const PLACEHOLDER = /\{\{\s*[^{}]+?\s*\}\}|\{[^{}]+\}/g;

function placeholders(text: string): string[] {
  return (text.match(PLACEHOLDER) ?? []).map(p => p.replace(/\s+/g, '')).sort();
}

/**
 * ICU messages (plural/select) are structured and cannot be safely translated
 * as plain text.
 */
export function isTranslatableText(text: string, maxLength = DEFAULT_MAX_TEXT_LENGTH): boolean {
  if (!text.trim() || text.length > maxLength) return false;
  return !/\{[^{}]*,\s*(plural|select|selectordinal)\b/.test(text);
}

export function preservesPlaceholders(source: string, translated: string): boolean {
  const a = placeholders(source);
  const b = placeholders(translated);
  return a.length === b.length && a.every((value, index) => value === b[index]);
}
