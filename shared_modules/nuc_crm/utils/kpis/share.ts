export function share(count: number, total: number): number {
  return total > 0 ? Math.round((count / total) * 100) : 0
}
