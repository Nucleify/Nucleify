export function normalizeUuid(v: unknown): string {
  if (v == null || v === '') return ''
  return String(v).trim()
}
