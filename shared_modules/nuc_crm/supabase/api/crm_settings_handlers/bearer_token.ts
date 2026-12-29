import { getHeader } from 'h3'

import type { ApiContext } from 'nuc_api'

export function bearerToken(ctx: ApiContext): string {
  const header = String(getHeader(ctx.event, 'authorization') ?? '')
  return header.toLowerCase().startsWith('bearer ')
    ? header.slice(7).trim()
    : ''
}
