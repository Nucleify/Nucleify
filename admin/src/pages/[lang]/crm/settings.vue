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
import { adminApiGet, adminApiSend, downloadText, useAdminToast } from '@admin'
import { useCrmLeads, useCrmSummary } from '@admin'
import {
  buildLeadsCsv,
  knowledgeToMarkdown,
  type NucCrmKnowledgeBaseInterface,
  parseKnowledgeBase,
} from 'nuc_crm'

useHead({ title: 'CRM · Settings' })

const tabs = [
  { label: 'SLA & preferences', value: 'general' },
  { label: 'KPIs', value: 'kpis' },
  { label: 'Reply knowledge', value: 'knowledge' },
  { label: 'Integrations', value: 'integrations' },
  { label: 'Data', value: 'data' },
] as const

type Tab = (typeof tabs)[number]['value']

const route = useRoute()
const router = useRouter()
const toast = useAdminToast()
const { summary, error, ensure, applySettings, permissions, settings } =
  useCrmSummary()
const { leads, ensure: ensureLeads } = useCrmLeads()
const knowledge = ref<NucCrmKnowledgeBaseInterface | null>(null)

const tab = computed<Tab>(() => {
  const value = String(route.query.tab ?? '')
  return tabs.some((t) => t.value === value) ? (value as Tab) : 'general'
})

function setTab(value: Tab) {
  void router.replace({
    query: { ...route.query, tab: value === 'general' ? undefined : value },
  })
}

async function loadKnowledge() {
  try {
    knowledge.value = await adminApiGet<NucCrmKnowledgeBaseInterface>(
      '/api/admin/crm/knowledge'
    )
  } catch (e) {
    toast.error(e, "Couldn't load reply knowledge.")
  }
}

async function exportLeads(format: 'csv' | 'json') {
  await ensureLeads()
  const stamp = new Date().toISOString().slice(0, 10)
  if (format === 'csv') {
    downloadText(buildLeadsCsv(leads.value), `crm-leads-${stamp}.csv`, 'text/csv')
  } else {
    downloadText(
      JSON.stringify(leads.value, null, 2),
      `crm-leads-${stamp}.json`,
      'application/json'
    )
  }
}

function exportKnowledge(format: 'json' | 'markdown') {
  if (!knowledge.value) return
  if (format === 'json') {
    downloadText(
      JSON.stringify(knowledge.value, null, 2),
      'crm-reply-knowledge.json',
      'application/json'
    )
  } else {
    downloadText(
      knowledgeToMarkdown(knowledge.value),
      'crm-reply-knowledge.md',
      'text/markdown'
    )
  }
}

async function importKnowledge(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  try {
    const base = parseKnowledgeBase(JSON.parse(await file.text()))
    if (!window.confirm(`Replace reply knowledge with ${base.articles.length} articles?`)) {
      return
    }
    knowledge.value = await adminApiSend<NucCrmKnowledgeBaseInterface>(
      '/api/admin/crm/knowledge',
      'PUT',
      { base }
    )
    toast.success('Knowledge imported.')
  } catch (e) {
    toast.error(e, "Couldn't import the file.")
  }
}

onMounted(() => {
  void ensure()
  void loadKnowledge()
})
</script>
