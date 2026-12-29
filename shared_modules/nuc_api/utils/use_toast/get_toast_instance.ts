import { toastState } from './state'
import type { ToastInstance } from './types'

export function getToastInstance(): ToastInstance | null {
  return toastState.toastInstance
}
