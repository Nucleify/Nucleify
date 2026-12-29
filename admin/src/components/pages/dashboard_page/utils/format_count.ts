export function formatCount(n: number) {
  return new Intl.NumberFormat().format(n || 0)
}
