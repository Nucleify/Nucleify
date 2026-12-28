import { closeToast } from './close_toast'
import { getToastInstance } from './get_toast_instance'
import type { ToastSeverityType } from './types'

import type { MessageOrMessagesType } from '../../types/errors/variables'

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

  const toast = getToastInstance()
  if (!toast?.add) return
  toast.add({
    severity,
    summary: message,
    life: life ?? 5000,
  })
}
