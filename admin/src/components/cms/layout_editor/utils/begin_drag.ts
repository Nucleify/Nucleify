import type { Ctx } from './context'

export function beginDrag(ctx: Ctx, index: number, row: HTMLElement, clientX: number, clientY: number) {
  ctx.dragArmed = true
  ctx.dragMoved = true
  ctx.dragHeight.value = Math.max(row.offsetHeight, 40)

  const rect = row.getBoundingClientRect()
  const clone = row.cloneNode(true) as HTMLElement
  clone.classList.add('admin-layout-editor-row--ghost')
  clone.style.width = `${rect.width}px`
  clone.style.position = 'fixed'
  clone.style.margin = '0'
  clone.style.zIndex = '9999'
  clone.style.pointerEvents = 'none'
  document.body.appendChild(clone)
  ctx.dragGhostEl = clone
  ctx.positionGhost(clientX, clientY)

  ctx.dragIndex.value = index
  ctx.dropSlot.value = index
  ctx.pendingIndex = null
  ctx.pendingRow = null
}
