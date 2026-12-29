import type { Ctx } from '../types'

export function onFileInput(ctx: Ctx, event: Event) {
  const input = event.target as HTMLInputElement
  ctx.uploadError.value = ''
  ctx.setPending(input.files?.[0] ?? null)
}
