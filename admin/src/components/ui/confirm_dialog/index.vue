<template>
  <nui-dialog
    v-if="open"
    visible
    :header="title"
    dismissable-mask
    @hide="onHide"
  >
    <p class="admin-muted" style="margin: 0">{{ message }}</p>
    <div slot="footer" class="admin-actions">
      <nui-button
        type="button"
        variant="outlined"
        :label="cancelLabel"
        @click="emit('cancel')"
      />
      <nui-button
        type="button"
        variant="filled"
        :label="confirmLabel"
        @click="onConfirm"
      />
    </div>
  </nui-dialog>
</template>

<script setup lang="ts">
import { onConfirm as onConfirmUtil, onHide as onHideUtil } from './utils'
withDefaults(
  defineProps<{
    open?: boolean
    title?: string
    message?: string
    confirmLabel?: string
    cancelLabel?: string
  }>(),
  {
    open: false,
    title: 'Confirm',
    message: 'Are you sure?',
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
  }
)

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

let closingViaConfirm = false

const ctx: Record<string, any> = {
  emit,
  get closingViaConfirm() { return closingViaConfirm },
  set closingViaConfirm(value) { closingViaConfirm = value },
  onConfirm,
  onHide,
}

function onConfirm() {
  return onConfirmUtil(ctx)
}

function onHide() {
  return onHideUtil(ctx)
}
</script>
