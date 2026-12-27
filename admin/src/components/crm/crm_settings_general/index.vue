<template>
  <div class="crm-grid">
    <AdminPanel title="Reply SLA & follow-ups">
      <form class="admin-form" novalidate @submit.prevent="save">
        <FieldNumber
          v-model="sla.replyOverdueDays"
          label="Reply overdue after (business days)"
          description="A lead still in New after this many weekdays counts as overdue."
        />
        <FieldNumber
          v-model="sla.followupFirstDays"
          label="First estimate follow-up (days)"
        />
        <FieldNumber
          v-model="sla.followupSecondDays"
          label="Second estimate follow-up (days)"
        />
        <FieldText
          v-model="sla.digestEmail"
          label="Digest email"
          type="email"
          description="Receives the follow-up check summary. Leave empty to skip."
        />
      </form>
    </AdminPanel>
    <AdminPanel title="Preferences">
      <form class="admin-form" novalidate @submit.prevent="save">
        <FieldSelect
          v-model="preferences.chartPeriod"
          label="Default overview period"
          :options="periodOptions"
        />
        <FieldSelect
          v-model="preferences.draftLocale"
          label="Reply draft language"
          :options="localeOptions"
        />
      </form>
      <div v-if="canEdit" class="admin-actions">
        <nui-button
          type="button"
          variant="filled"
          :label="saving ? 'Saving…' : 'Save settings'"
          :disabled.prop="saving"
          @click="save"
        />
      </div>
    </AdminPanel>
  </div>
</template>

<script setup lang="ts">
import { adminApiSend, useAdminToast } from '@admin'
import {
  CRM_OVERVIEW_PERIODS,
  type CrmOverviewPeriod,
  type NucCrmSettingsInterface,
} from 'nuc_crm'

const props = defineProps<{
  settings: NucCrmSettingsInterface
  canEdit: boolean
}>()

const emit = defineEmits<{ saved: [settings: NucCrmSettingsInterface] }>()

const toast = useAdminToast()
const saving = ref(false)
const sla = reactive({ ...props.settings.sla })
const preferences = reactive<{ chartPeriod: string; draftLocale: string }>({
  ...props.settings.preferences,
})

watch(
  () => props.settings,
  (next) => {
    Object.assign(sla, next.sla)
    Object.assign(preferences, next.preferences)
  }
)

const periodOptions = CRM_OVERVIEW_PERIODS.map((p) => ({
  label: p.label,
  value: p.value,
}))
const localeOptions = [
  { label: 'Match the lead', value: 'auto' },
  { label: 'Always English', value: 'en' },
  { label: 'Always Polish', value: 'pl' },
]

async function save() {
  if (!props.canEdit || saving.value) return
  saving.value = true
  try {
    const settings = await adminApiSend<NucCrmSettingsInterface>(
      '/api/admin/crm/settings',
      'PATCH',
      {
        sla: { ...sla },
        preferences: {
          chartPeriod: preferences.chartPeriod as CrmOverviewPeriod,
          draftLocale: preferences.draftLocale,
        },
      }
    )
    toast.success('Settings saved.')
    if (settings) emit('saved', settings)
  } catch (e) {
    toast.error(e, "Couldn't save settings.")
  } finally {
    saving.value = false
  }
}
</script>
