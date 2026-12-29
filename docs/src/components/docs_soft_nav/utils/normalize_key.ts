export function normalizeKey(href: string): string {
  const url = new URL(href, location.href)
  let path = url.pathname
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1)
  return path || '/'
}
