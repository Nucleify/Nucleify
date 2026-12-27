<template>
  <div class="crm-page">
    <AdminPageHeader
      title="CRM settings"
      description="Reply SLA, overview KPIs, reply knowledge and integrations."
    />

    <div class="admin-filter-chips" role="tablist" aria-label="Settings">
      <button
        v-for="option in tabs"
        :key="option.value"
        type="button"
        role="tab"
        class="admin-filter-chip"
        :class="{ 'is-active': tab === option.value }"
        :aria-selected="tab === option.value"
        @click="setTab(option.value)"
      >
        {{ option.label }}
      </button>
    </div>

    <p v-if="!permissions.settings && summary" class="admin-muted">
      You can view these settings. Changing them requires the CRM settings
      permission.
    </p>

    <AdminSkeleton v-if="!summary && !error" height="20rem" />
    <p v-else-if="error" class="admin-form-error">{{ error }}</p>
    <template v-else>
      <CrmSettingsGeneral
        v-if="tab === 'general'"
        :settings="settings"
        :can-edit="permissions.settings"
        @saved="applySettings"
      />
      <CrmSettingsKpis
        v-else-if="tab === 'kpis'"
        :settings="settings"
        :can-edit="permissions.settings"
        @saved="applySettings"
      />
      <template v-else-if="tab === 'knowledge'">
        <AdminSkeleton v-if="!knowledge" height="20rem" />
        <CrmSettingsKnowledge
          v-else
          :knowledge="knowledge"
          :can-edit="permissions.settings"
          @saved="knowledge = $event"
        />
      </template>
      <CrmSettingsIntegrations v-else-if="tab === 'integrations'" />
      <div v-else class="crm-grid">
        <AdminPanel title="Export">
          <p class="admin-muted">
            Download CRM data for backups or other tools.
          </p>
          <div class="admin-actions">
            <nui-button
              type="button"
              variant="outlined"
              label="Leads (CSV)"
              @click="exportLeads('csv')"
            />
            <nui-button
              type="button"
              variant="outlined"
              label="Leads (JSON)"
              @click="exportLeads('json')"
            />
            <nui-button
              type="button"
              variant="outlined"
              label="Knowledge (JSON)"
              :disabled.prop="!knowledge"
              @click="exportKnowledge('json')"
            />
            <nui-button
              type="button"
              variant="outlined"
              label="Knowledge (Markdown)"
              :disabled.prop="!knowledge"
              @click="exportKnowledge('markdown')"
            />
          </div>
        </AdminPanel>
        <AdminPanel v-if="permissions.settings" title="Import knowledge">
          <p class="admin-muted">
            Replace reply knowledge with a JSON export. Current articles are
            overwritten.
          </p>
          <input
            type="file"
            accept="application/json,.json"
            @change="importKnowledge"
          />
        </AdminPanel>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { CRM_SETTINGS_TABS as tabs } from './constants'
import { useCrmSettingsPage } from './use_crm_settings_page'

const {
  summary,
  error,
  applySettings,
  permissions,
  settings,
  knowledge,
  tab,
  setTab,
  exportLeads,
  exportKnowledge,
  importKnowledge,
} = useCrmSettingsPage()
</script>
