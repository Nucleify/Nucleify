export function deltaPct(total: number, prevTotal: number): number {
  if (prevTotal > 0) return Math.round(((total - prevTotal) / prevTotal) * 100)
  return total > 0 ? 100 : 0
}
