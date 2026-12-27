export function clampInt(
  value: unknown,
  min: number,
  max: number,
  fallback: number
) {
  const n = Math.round(Number(value))
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}
