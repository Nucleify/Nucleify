export function bump(map: Record<string, number>, key: string) {
  map[key] = (map[key] ?? 0) + 1
}
