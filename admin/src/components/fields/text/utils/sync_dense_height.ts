import { nextTick } from 'vue'
import type { Ctx } from './context'

export async function syncDenseHeight(ctx: Ctx) {
  if (!ctx.props.dense || !import.meta.client) return
  const el = ctx.host.value as unknown as HTMLElement | null
  if (!el) return
  try {
    await customElements.whenDefined('nui-input-text')
  } catch {
    return
  }
  await nextTick()
  const input = el.shadowRoot?.querySelector(
    '.nui-input-text-input'
  ) as HTMLElement | null
  if (!input) return
  input.style.boxSizing = 'border-box'
  input.style.minHeight = 'var(--admin-control-h)'
  input.style.height = 'var(--admin-control-h)'
  input.style.paddingTop = '0'
  input.style.paddingBottom = '0'
  input.style.lineHeight = 'var(--admin-control-h)'
}
