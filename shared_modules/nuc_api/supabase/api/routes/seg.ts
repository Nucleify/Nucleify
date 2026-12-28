import type { ApiContext } from '../../../types/context'

export function seg(ctx: ApiContext, index: number): string | undefined {
  return ctx.segments[index]
}
