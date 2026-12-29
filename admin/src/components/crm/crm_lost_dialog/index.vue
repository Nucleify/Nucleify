<template>
  <nui-dialog
    v-if="open"
    visible
    header="Mark lead as lost"
    dismissable-mask
    @hide="emit('cancel')"
  >
    <form class="admin-form" novalidate @submit.prevent="onConfirm">
      <FieldSelect
        v-model="reason"
        label="Lost reason"
        :options="reasonOptions"
      />
    </form>
    <div slot="footer" class="admin-actions">
      <nui-button
        type="button"
        variant="outlined"
        label="Cancel"
        @click="emit('cancel')"
      />
      <nui-button
        type="button"
        variant="filled"
        label="Mark lost"
        @click="onConfirm"
      />
    </div>
  </nui-dialog>
</template>

<script setup lang="ts">
import { CRM_LOST_REASON_OPTIONS as reasonOptions } from './constants'
import type { CrmLostDialogEmit, CrmLostDialogProps } from './types'
import { useCrmLostDialog } from './use_crm_lost_dialog'

const props = defineProps<CrmLostDialogProps>()

const emit = defineEmits<CrmLostDialogEmit>()

const { reason, onConfirm } = useCrmLostDialog(props, emit)
</script>
