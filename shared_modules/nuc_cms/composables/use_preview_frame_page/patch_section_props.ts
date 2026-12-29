export function patchSectionProps(
  target: Record<string, unknown>,
  incoming: Record<string, unknown>
) {
  for (const key of Object.keys(target)) {
    if (!(key in incoming)) delete target[key]
  }
  Object.assign(target, incoming)
}
