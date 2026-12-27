export function looksLikePath(text: string): boolean {
  return (
    text.startsWith('./') ||
    text.startsWith('../') ||
    text.startsWith('/') ||
    /\.[a-zA-Z0-9]+$/.test(text)
  )
}
