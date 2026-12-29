import { tipTrigger } from './tip_trigger'
import type { NuiTooltipEl } from './types'

export function hideCopiedTip(tip: NuiTooltipEl): void {
  tip.autoHide = true
  tip.value = ''
  tipTrigger(tip)?.dispatchEvent(new Event('mouseleave'))
}
