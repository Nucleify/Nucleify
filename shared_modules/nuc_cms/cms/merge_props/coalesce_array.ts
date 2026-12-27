/** Non-empty array from CMS, else fallback. */
export function coalesceArray<T>(
  override: unknown,
  fallback: readonly T[]
): T[] {
  if (Array.isArray(override) && override.length > 0) {
    return override as T[]
  }
  return [...fallback]
}
