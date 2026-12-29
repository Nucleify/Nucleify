import { tipTrigger } from './tip_trigger'
import type { NuiTooltipEl } from './types'

/** Force-open nui-tooltip after a successful clipboard copy. */
export function showCopiedTip(tip: NuiTooltipEl, label: string): void {
  tip.autoHide = false
  tip.value = label
  const trigger = tipTrigger(tip)
  if (!trigger) return
  // nui-tooltip opens only on mouseenter/focusin — re-fire after value is set.
  tip.autoHide = true
  trigger.dispatchEvent(new Event('mouseleave'))
  tip.autoHide = false
  requestAnimationFrame(() => {
    trigger.dispatchEvent(new Event('mouseenter'))
  })
}
