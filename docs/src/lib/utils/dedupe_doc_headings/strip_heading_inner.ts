export function stripHeadingInner(fragment: string): string {
  const m = fragment.match(/^<h([12])[^>]*>([\s\S]*)<\/h\1>/i)
  return (m?.[2] ?? '').trim()
}
