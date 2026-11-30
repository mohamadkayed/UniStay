import { ARABIC_ERRORS } from './arabicErrors.js'
import { ARABIC_NOTIFICATIONS } from './arabicNotifications.js'
import { ARABIC_RULES } from './arabicRules.js'

// The server writes every message in English. For a request in Arabic (Accept-Language: ar),
// the language middleware passes the answer through toArabic() just before it is sent.
// A message that is not in the dictionaries simply stays in English.
const DICTIONARY = { ...ARABIC_RULES, ...ARABIC_ERRORS, ...ARABIC_NOTIFICATIONS }

function escapeForRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Keys with gaps, like 'This listing is {0}, so it can\'t be changed.', match messages that have a value in the gap.
// Each one becomes a regular expression: the gaps become (.+?), so the values can be read back.
const PATTERNS = Object.keys(DICTIONARY)
  .filter((key) => /\{\d+\}/.test(key))
  .map((key) => ({
    regex: new RegExp(`^${escapeForRegex(key).replace(/\\\{(\d+)\\\}/g, '(.+?)')}$`, 's'),
    order: [...key.matchAll(/\{(\d+)\}/g)].map((match) => Number(match[1])),
    arabic: DICTIONARY[key],
  }))

// "Your request was accepted" → its Arabic. A value inside a sentence (a status, a field name) is translated too.
export function toArabic(text) {
  if (typeof text !== 'string' || !text) return text
  if (DICTIONARY[text] !== undefined) return DICTIONARY[text]
  for (const pattern of PATTERNS) {
    const match = text.match(pattern.regex)
    if (!match) continue
    const values = {}
    pattern.order.forEach((gap, index) => { values[gap] = toArabic(match[index + 1]) })
    return pattern.arabic.replace(/\{(\d+)\}/g, (gap, index) => values[index] ?? '')
  }
  return text
}

// The parts of an answer that people read: the message, a notice, the field errors and notifications
export function translateBody(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) return body
  const copy = { ...body }
  if (typeof copy.message === 'string') copy.message = toArabic(copy.message)
  if (typeof copy.notice === 'string') copy.notice = toArabic(copy.notice)
  if (copy.errors && typeof copy.errors === 'object') {
    copy.errors = Object.fromEntries(Object.entries(copy.errors).map(([field, message]) => [field, toArabic(message)]))
  }
  // GET /notifications and PATCH /notifications/:id/read: notifications are saved in English and translated when read
  if (Array.isArray(copy.notifications)) copy.notifications = copy.notifications.map(translateNotification)
  if (copy.type && typeof copy.title === 'string' && 'isRead' in copy) return translateNotification(copy)
  return copy
}

function translateNotification(notification) {
  return { ...notification, title: toArabic(notification.title), message: toArabic(notification.message) }
}
