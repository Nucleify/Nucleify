import { coalesceStringRows } from '../merge_props'

export function snippetLines(
  override: unknown,
  fallback: readonly string[]
): string[] {
  if (typeof override === 'string' && override.length) {
    return override.split('\n')
  }
  if (Array.isArray(override) && override.length) {
    if (typeof override[0] === 'string') return override as string[]
    return coalesceStringRows(override, fallback)
  }
  return [...fallback]
}
