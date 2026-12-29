export function text(value: unknown, max: number): string {
  return String(value ?? '')
    .trim()
    .slice(0, max)
}
