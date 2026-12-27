export function stringRows(values: readonly string[]): { value: string }[] {
  return values.map((value) => ({ value }))
}
