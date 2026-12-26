import type { Ctx } from './context'

export function onDrop(ctx: Ctx, event: DragEvent) {
  ctx.dragOver.value = false
  const file = event.dataTransfer?.files?.[0] ?? null
  if (!file) return
  ctx.uploadError.value = ''
  ctx.setPending(file)
}
