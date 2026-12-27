export function composeHomeContactMessage(input: { note?: string }): string {
  return input.note?.trim() ?? ''
}
