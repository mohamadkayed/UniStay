// Turns the user's text into a "plain text" pattern. In a regex, characters like . * + ( ) [ have a meaning:
// ".*" would match everything, and a pattern like "(a+)+$" can make MongoDB work for a very long time (ReDoS).
// The \ in front of each special character makes it mean only itself, so "a.b" finds exactly "a.b".
export function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
