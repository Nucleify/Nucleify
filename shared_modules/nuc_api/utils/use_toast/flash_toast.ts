import { closeToast } from './close_toast'
import { getToastInstance } from './get_toast_instance'
import type { ToastSeverityType } from './types'

import type { MessageOrMessagesType } from '../../types/errors'

export function flashToast(
  messageOrMessages: MessageOrMessagesType,
  severity: ToastSeverityType,
  life?: number
): void {
  closeToast()

  let message = ''

  switch (typeof messageOrMessages) {
    case 'string':
      message = messageOrMessages
      break
    default:
      if (severity === 'warn') {
        message = 'Validation errors:'
      }
      for (const value in messageOrMessages) {
        if (Object.hasOwn(messageOrMessages, value)) {
          message += `\n- ${messageOrMessages[value as keyof typeof messageOrMessages]}`
        }
      }
      break
  }

  const payload = {
    severity,
    summary: message,
    life: life ?? 5000,
  }
  const toast = getToastInstance()
  if (toast?.add) {
    toast.add(payload)
    return
  }
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('nui-toast-add', { detail: payload }))
}
