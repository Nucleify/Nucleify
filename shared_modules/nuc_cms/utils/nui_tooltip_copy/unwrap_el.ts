export function unwrapEl(el: unknown): HTMLElement | null {
  if (el instanceof HTMLElement) return el
  if (el && typeof el === 'object' && '$el' in el) {
    const nested = (el as { $el: unknown }).$el
    if (nested instanceof HTMLElement) return nested
  }
  return null
}
