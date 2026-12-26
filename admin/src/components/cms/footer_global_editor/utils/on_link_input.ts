import type { Ctx } from './context'

export function onLinkInput(ctx: Ctx, 
  index: number,
  key: 'label' | 'href',
  event: Event
) {
  const target = event.target as HTMLInputElement | null
  ctx.setLinkField(index, key, target?.value ?? '')
}
