export function normalizePath(raw: unknown): string {
  const value = String(raw ?? '').trim()
  if (!value) return ''
  return value.startsWith('/') ? value : `/${value}`
}
