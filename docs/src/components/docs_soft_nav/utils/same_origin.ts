export function sameOrigin(href: string): boolean {
  try {
    return new URL(href, location.href).origin === location.origin
  } catch {
    return false
  }
}
