import type { ConfirmDialogEmit, Ctx } from '../types'
import { onConfirm as onConfirmUtil } from './on_confirm'
import { onHide as onHideUtil } from './on_hide'

export function useConfirmDialog(emit: ConfirmDialogEmit) {
  let closingViaConfirm = false

  const ctx: Ctx = {
    emit,
    get closingViaConfirm() {
      return closingViaConfirm
    },
    set closingViaConfirm(value) {
      closingViaConfirm = value
    },
    onConfirm,
    onHide,
  }

  function onConfirm() {
    return onConfirmUtil(ctx)
  }

  function onHide() {
    return onHideUtil(ctx)
  }

  return { onConfirm, onHide }
}
