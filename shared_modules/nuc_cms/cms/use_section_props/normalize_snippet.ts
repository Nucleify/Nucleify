export function normalizeSnippet(
  raw: unknown,
  fallback: readonly string[]
): string[] {
  if (Array.isArray(raw) && raw.length > 0) return raw.map(String)
  if (typeof raw === 'string' && raw.length > 0) return raw.split('\n')
  return [...fallback]
}
