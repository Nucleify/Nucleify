export function coalesceBoolean(override: unknown, fallback: boolean): boolean {
  if (typeof override === 'boolean') return override
  return fallback
}
