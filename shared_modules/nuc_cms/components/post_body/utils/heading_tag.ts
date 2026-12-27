export function headingTag(level: unknown): string {
  const n = Number(level || 2)
  if (n === 3) return 'h3'
  if (n === 4) return 'h4'
  return 'h2'
}
