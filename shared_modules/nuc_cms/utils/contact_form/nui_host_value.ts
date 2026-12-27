/** Live value from a Lit host ref (fallback when Vue state lagged behind). */
export function nuiHostValue(
  host: { value?: unknown } | null | undefined
): string {
  return typeof host?.value === 'string' ? host.value : ''
}
