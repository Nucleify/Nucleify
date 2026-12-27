export function hasDuplicateAdjacent(parts: string[]): boolean {
  for (let i = 1; i < parts.length; i += 1) {
    if (parts[i] === parts[i - 1]) return true
  }
  return false
}
