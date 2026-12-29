import { toastState } from './state'
import type { ToastInstance } from './types'

export function setToastInstance(instance: ToastInstance): void {
  toastState.toastInstance = instance
}
