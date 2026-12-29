import type { Ctx } from '../types'

export function isValidFooterHref(ctx: Ctx, href: string) {
  if (href.startsWith('/')) return true
  try {
    const url = new URL(href)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}
