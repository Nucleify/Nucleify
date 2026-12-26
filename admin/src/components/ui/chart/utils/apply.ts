import type { Ctx } from './context'

export function apply(ctx: Ctx) {
  const el = ctx.host.value as
    | (HTMLElement & {
        type?: string
        data?: unknown
        options?: unknown
      })
    | null
  if (!el) return
  el.type = ctx.props.type
  el.data = ctx.props.data
  el.options = ctx.props.options
}
