import { isPlainObject } from './is_plain_object'

/** Rows like `{ value: string }` → string[]; falls back when empty. */
export function coalesceStringRows(
  override: unknown,
  fallback: readonly string[]
): string[] {
  if (!Array.isArray(override) || override.length === 0) return [...fallback]
  const next = override
    .map((row) => {
      if (typeof row === 'string') return row
      if (isPlainObject(row) && typeof row.value === 'string') return row.value
      if (isPlainObject(row) && typeof row.label === 'string') return row.label
      if (isPlainObject(row) && typeof row.text === 'string') return row.text
      if (isPlainObject(row) && typeof row.command === 'string')
        return row.command
      return ''
    })
    .filter((s) => s.length > 0)
  return next.length > 0 ? next : [...fallback]
}
