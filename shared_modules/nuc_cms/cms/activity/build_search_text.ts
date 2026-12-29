export function buildSearchText(parts: unknown[]): string {
  const chunks: string[] = []
  const walk = (value: unknown) => {
    if (typeof value === 'string') {
      const t = value.trim()
      if (t) chunks.push(t)
      return
    }
    if (Array.isArray(value)) {
      for (const item of value) walk(item)
      return
    }
    if (value && typeof value === 'object') {
      for (const v of Object.values(value as Record<string, unknown>)) walk(v)
    }
  }
  for (const part of parts) walk(part)
  return chunks.join(' ').slice(0, 8000)
}
