/** Vue `.value`, React `.current`, or a plain element after host convert. */
export function resolveRootEl(
  rootRef: unknown
): HTMLElement | null | undefined {
  if (!rootRef) return null
  if (typeof HTMLElement !== 'undefined' && rootRef instanceof HTMLElement)
    return rootRef
  if (typeof rootRef === 'object') {
    const box = rootRef as { value?: unknown; current?: unknown }
    if ('value' in box) {
      const v = box.value
      return v instanceof HTMLElement || v == null
        ? (v as HTMLElement | null | undefined)
        : null
    }
    if ('current' in box) {
      const v = box.current
      return v instanceof HTMLElement || v == null
        ? (v as HTMLElement | null | undefined)
        : null
    }
  }
  return null
}
