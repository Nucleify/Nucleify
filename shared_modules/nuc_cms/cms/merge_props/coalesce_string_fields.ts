import { coalesceString } from './coalesce_string'
import { isPlainObject } from './is_plain_object'

/** Shallow string-field merge for CMS object bags (glance, etc.). */
export function coalesceStringFields<T extends Record<string, string>>(
  override: unknown,
  fallback: T
): T {
  if (!isPlainObject(override)) return { ...fallback }
  const out = { ...fallback }
  for (const key of Object.keys(fallback) as Array<keyof T & string>) {
    out[key] = coalesceString(override[key], fallback[key]!) as T[typeof key]
  }
  return out
}
