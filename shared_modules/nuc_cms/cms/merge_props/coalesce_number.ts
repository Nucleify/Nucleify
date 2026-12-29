export function coalesceNumber(override: unknown, fallback: number): number {
  if (typeof override === 'number' && Number.isFinite(override)) return override
  return fallback
}
