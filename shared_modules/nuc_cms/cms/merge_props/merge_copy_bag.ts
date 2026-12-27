/** Shallow merge of string fields from CMS onto a copy bag. */
export function mergeCopyBag<T extends Record<string, string>>(
  defaults: T,
  props: Record<string, unknown> | undefined | null,
  keys: (keyof T & string)[]
): T {
  const out = { ...defaults }
  if (!props) return out
  for (const key of keys) {
    const v = props[key]
    // Present string wins — including "" so CMS can intentionally blank a field.
    if (typeof v === 'string') {
      ;(out as Record<string, string>)[key] = v
    }
  }
  return out
}
