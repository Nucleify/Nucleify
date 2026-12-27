/**
 * If CMS still has the old single-line form of a default that now uses Enter
 * (`\n`), restore the multiline default so layout is content-driven.
 */
export function restoreMultilineDefaults(
  bag: Record<string, string>,
  defaults: Record<string, string>,
  keys: readonly string[]
): Record<string, string> {
  const out = { ...bag }
  for (const key of keys) {
    const cur = out[key]
    const def = defaults[key]
    if (
      typeof cur === 'string' &&
      typeof def === 'string' &&
      def.includes('\n') &&
      cur === def.replace(/\n/g, ' ')
    ) {
      out[key] = def
    }
  }
  return out
}
