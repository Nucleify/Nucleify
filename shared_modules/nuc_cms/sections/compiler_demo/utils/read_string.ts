export function readString(source: string, start: number): number {
  const quote = source[start]!
  let j = start + 1
  while (j < source.length) {
    if (source[j] === '\\') {
      j += 2
      continue
    }
    if (source[j] === quote) return j + 1
    j += 1
  }
  return source.length
}
