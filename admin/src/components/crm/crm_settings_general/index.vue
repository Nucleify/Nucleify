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
import {
  CRM_DRAFT_LOCALE_OPTIONS as localeOptions,
  CRM_PERIOD_OPTIONS as periodOptions,
} from './constants'
import type { CrmSettingsGeneralEmit, CrmSettingsGeneralProps } from './types'
import { useCrmSettingsGeneral } from './use_crm_settings_general'

const props = defineProps<CrmSettingsGeneralProps>()

const emit = defineEmits<CrmSettingsGeneralEmit>()

const { saving, sla, preferences, save } = useCrmSettingsGeneral(props, emit)
</script>
