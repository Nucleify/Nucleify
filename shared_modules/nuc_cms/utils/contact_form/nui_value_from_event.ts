/**
 * Read the string value from a Lit nui-* host event.
 *
 * Lit dispatches `CustomEvent` with `detail.value`, and the native shadow
 * `input` also bubbles (composed). Prefer `detail.value`, then the host
 * `.value` property (already updated by Lit), then the inner control from
 * `composedPath`. Never treat a numeric native `event.detail` as the value.
 */
export function nuiValueFromEvent(event: Event): string | null {
  if (event instanceof CustomEvent) {
    const detail = (event as CustomEvent<{ value?: unknown }>).detail
    if (
      detail &&
      typeof detail === 'object' &&
      typeof detail.value === 'string'
    ) {
      return detail.value
    }
  }

  const host = event.currentTarget as { value?: unknown } | null
  if (typeof host?.value === 'string') return host.value

  const path =
    typeof event.composedPath === 'function' ? event.composedPath() : []
  for (const node of path) {
    if (
      node instanceof HTMLInputElement ||
      node instanceof HTMLTextAreaElement ||
      node instanceof HTMLSelectElement
    ) {
      return node.value
    }
  }

  return null
}
