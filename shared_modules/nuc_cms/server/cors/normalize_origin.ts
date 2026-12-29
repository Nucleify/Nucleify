export function normalizeOrigin(value: unknown): string {
  return String(value || '')
    .trim()
    .replace(/\/$/, '')
}
