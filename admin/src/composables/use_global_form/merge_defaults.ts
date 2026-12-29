export function mergeDefaults(
  data: Record<string, unknown>,
  defaults: Record<string, unknown>
): Record<string, unknown> {
  const merged = { ...defaults, ...data }
  for (const [key, val] of Object.entries(defaults)) {
    const cur = data[key]
    if (
      cur === undefined ||
      cur === null ||
      cur === '' ||
      (Array.isArray(cur) && cur.length === 0 && Array.isArray(val))
    ) {
      merged[key] = structuredClone(val)
    }
  }
  return merged
}
