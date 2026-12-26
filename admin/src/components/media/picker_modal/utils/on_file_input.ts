import type { Ctx } from './context'

export function onFileInput(ctx: Ctx, event: Event) {
  const input = event.target as HTMLInputElement
  ctx.uploadError.value = ''
  ctx.setPending(input.files?.[0] ?? null)
}
