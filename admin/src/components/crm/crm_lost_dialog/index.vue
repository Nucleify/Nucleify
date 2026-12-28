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
import { CRM_LOST_REASONS, type CrmLostReason } from 'nuc_crm'

const props = defineProps<{ open: boolean }>()

const emit = defineEmits<{
  confirm: [reason: CrmLostReason]
  cancel: []
}>()

const reason = ref<string>('no_reply')
const reasonOptions = CRM_LOST_REASONS.map((r) => ({
  label: r.label,
  value: r.value,
}))

watch(
  () => props.open,
  (open) => {
    if (open) reason.value = 'no_reply'
  }
)

function onConfirm() {
  emit('confirm', reason.value as CrmLostReason)
}
</script>
