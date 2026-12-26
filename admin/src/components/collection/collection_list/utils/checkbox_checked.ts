import type { Ctx } from './context'

export function checkboxChecked(ctx: Ctx, event: Event): boolean {
  const detail = (event as CustomEvent<{ checked?: boolean }>).detail
  if (detail && typeof detail.checked === 'boolean') return detail.checked
  const host = event.currentTarget as { checked?: boolean } | null
  return Boolean(host?.checked)
}
