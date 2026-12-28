import { readBody } from 'h3'

import type { ApiContext, Json } from '../../../types/context'

export async function readJsonBody(ctx: ApiContext): Promise<Json> {
  return ((await readBody(ctx.event)) as Json | null) ?? {}
}
