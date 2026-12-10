/**
 * Aurum is English-only (decision of 10/12/2026). The `{ es, en }` maps that
 * still exist in the Academy and portal are legacy: `useCopy` always returns
 * the English entry. There is no language toggle anymore.
 */
const SUPPORTED = ['en']
const current = 'en'

if (typeof document !== 'undefined') document.documentElement.lang = current

export function getLang() {
  return current
}

/** Kept for compatibility; the language never changes. */
export function setLang() {}

/** Kept for compatibility; the language never changes. */
export function toggleLang() {}

export function useLang() {
  return current
}

/** Pick the English value from a `{ es, en }` map (falls back to `es` only if `en` is missing). */
export function useCopy(map) {
  return map.en ?? map.es
}

export { SUPPORTED }
