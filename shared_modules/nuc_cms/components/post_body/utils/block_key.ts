export function blockKey(
  block: Record<string, unknown>,
  index: number
): string {
  return String(block.id || `${block.type}-${index}`)
}
