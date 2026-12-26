import type { Ctx } from './context'

export function onChange(ctx: Ctx, event: Event) {
  const detail = (event as CustomEvent<{ checked?: boolean }>).detail
  if (detail && typeof detail.checked === 'boolean') {
    ctx.emit('update:checked', detail.checked)
    return
  }
  const host = event.currentTarget as { checked?: boolean } | null
  ctx.emit('update:checked', Boolean(host?.checked))
}
