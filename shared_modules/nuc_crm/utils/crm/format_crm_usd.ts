export function formatCrmUsd(amount: number): string {
  if (amount <= 0) return '$0'
  if (amount >= 1000) {
    const k = amount / 1000
    return `$${Number.isInteger(k) ? k : k.toFixed(1)}k`
  }
  return `$${amount}`
}
