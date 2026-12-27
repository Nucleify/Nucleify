import { toSeverity } from './to_severity'
import { toastDurationMs } from './toast_duration_ms'
import type { ToastTone } from './types'

export function push(message: string, tone: ToastTone = 'info') {
  if (!import.meta.client) return
  window.dispatchEvent(
    new CustomEvent('nui-toast-add', {
      detail: {
        severity: toSeverity(tone),
        summary: message,
        life: toastDurationMs(),
      },
    })
  )
}
