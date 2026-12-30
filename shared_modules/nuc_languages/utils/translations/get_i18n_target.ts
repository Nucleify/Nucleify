export function getI18nTarget(nuxtI18n: unknown): unknown {
  if (nuxtI18n == null || typeof nuxtI18n !== 'object') return nuxtI18n
  const g = (nuxtI18n as { global?: unknown }).global
  if (
    g != null &&
    typeof g === 'object' &&
    typeof (g as { getLocaleMessage?: unknown }).getLocaleMessage === 'function'
  ) {
    return g
  }
  return nuxtI18n
}
