import type { Ctx } from './context'

export function onKeydown(ctx: Ctx, event: KeyboardEvent) {
  if (!ctx.open.value || !ctx.results.value.length) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    ctx.active.value = (ctx.active.value + 1) % ctx.results.value.length
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    ctx.active.value =
      (ctx.active.value - 1 + ctx.results.value.length) % ctx.results.value.length
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const row = ctx.results.value[ctx.active.value]
    if (row) ctx.go(row.to)
  } else if (event.key === 'Escape') {
    ctx.open.value = false
  }
}
