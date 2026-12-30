import type { CrmLostReason } from '@shared_modules'
import { ref, watch } from 'vue'
import type { CrmLostDialogEmit, CrmLostDialogProps } from './types'

export function useCrmLostDialog(
  props: CrmLostDialogProps,
  emit: CrmLostDialogEmit
) {
  const reason = ref<string>('no_reply')

  watch(
    () => props.open,
    (open) => {
      if (open) reason.value = 'no_reply'
    }
  )

  function onConfirm() {
    emit('confirm', reason.value as CrmLostReason)
  }

  return { reason, onConfirm }
}
