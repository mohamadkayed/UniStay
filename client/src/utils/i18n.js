import { ARABIC } from './translations'

// Arabic or English. The English sentence itself is the key: t('Log in') shows "Log in" in English
// and the Arabic of "Log in" in Arabic. So the code stays readable, and English never needs a dictionary.
const STORAGE_KEY = 'language'

function readLanguage() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'ar' ? 'ar' : 'en'
  } catch {
    return 'en' // private mode or blocked storage: English
  }
}

// Read once when the site starts. Switching saves the choice and reloads the page (see setLanguage),
// so every text, every list in constants.js and the page direction are drawn again in the new language.
export const LANGUAGE = readLanguage()
export const IS_ARABIC = LANGUAGE === 'ar'
// For dates and numbers: Arabic words with Western digits (1, 2, 3), the way prices and dates are written in Lebanon
export const LOCALE = IS_ARABIC ? 'ar-LB-u-nu-latn' : 'en-US'

export function setLanguage(language) {
  try {
    localStorage.setItem(STORAGE_KEY, language)
  } catch {
    // Storage blocked: the switch still works for this page view
  }
  window.location.reload()
}

// Development only: every English text with no Arabic yet, to find what is left to translate
const missing = new Set()
if (import.meta.env.DEV) window.__missingTranslations = missing

// t('Hello') → the Arabic of "Hello" (or "Hello" in English).
// values fill the numbered gaps: t('{0} is now live', [title]) → "Sunny Studio is now live".
// The spaces around the text are kept, for JSX text such as " waiting" written next to a number.
export function t(text, values = []) {
  if (typeof text !== 'string') return text // e.g. a city that is not filled in yet
  const core = text.trim()
  let translated = core
  if (IS_ARABIC && core) {
    if (ARABIC[core] !== undefined) translated = ARABIC[core]
    else missing.add(core)
  }
  const filled = translated.replace(/\{(\d+)\}/g, (gap, index) => String(values[index] ?? ''))
  return text.match(/^\s*/)[0] + filled + text.match(/\s*$/)[0]
}

// A count with the right word: plural(1, '1 review', '{0} reviews') → "1 review", plural(3, ...) → "3 reviews".
// Each form is a whole text, so Arabic can translate both forms in its own way.
export function plural(count, one, many) {
  return count === 1 ? t(one) : t(many, [count])
}
