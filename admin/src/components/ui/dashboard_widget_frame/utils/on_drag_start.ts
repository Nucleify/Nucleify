import type { Ctx } from './context'

export function onDragStart(ctx: Ctx, event: DragEvent) {
  event.dataTransfer?.setData('text/plain', 'widget')
  ctx.emit('dragstart')
}
