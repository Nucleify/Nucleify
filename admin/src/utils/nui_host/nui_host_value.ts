export function nuiHostValue(
  host: { value?: unknown } | null | undefined
): string {
  return typeof host?.value === 'string' ? host.value : ''
}
