import type { NuiTooltipEl } from './types'

export function tipTrigger(tip: NuiTooltipEl): Element | null {
  return tip.shadowRoot?.querySelector('.nui-tooltip-trigger') ?? null
}
