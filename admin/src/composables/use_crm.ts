import {
  CRM_DEFAULT_KPIS,
  CRM_DEFAULT_PREFERENCES,
  CRM_DEFAULT_SLA,
  CRM_UNASSIGNED_OWNER,
  type NucCrmLeadInterface,
  type NucCrmPermissionsInterface,
  type NucCrmSettingsInterface,
  type NucCrmSummaryInterface,
} from 'nuc_crm'
import { computed, ref } from 'vue'
import { apiGet } from './use_api'

const NO_PERMISSIONS: NucCrmPermissionsInterface = {
  read: false,
  write: false,
  send: false,
  documents: false,
  settings: false,
}

const DEFAULT_SETTINGS: NucCrmSettingsInterface = {
  sla: { ...CRM_DEFAULT_SLA },
  preferences: { ...CRM_DEFAULT_PREFERENCES },
  kpis: CRM_DEFAULT_KPIS.map((kpi) => ({ ...kpi })),
}

/** Permissions, owner options and settings shared by every CRM page. */
export function useCrmSummary() {
  const summary = useState<NucCrmSummaryInterface | null>(
    'crm-summary',
    () => null
  )
  const error = ref('')

  async function refresh() {
    try {
      summary.value = await apiGet<NucCrmSummaryInterface>(
        '/api/admin/crm/summary'
      )
      error.value = ''
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load CRM'
    }
    return summary.value
  }

  async function ensure() {
    return summary.value ?? refresh()
  }

  function applySettings(settings: NucCrmSettingsInterface) {
    if (summary.value) summary.value = { ...summary.value, settings }
  }

  return {
    summary,
    error,
    refresh,
    ensure,
    applySettings,
    permissions: computed(
      () => summary.value?.permissions ?? NO_PERMISSIONS
    ),
    settings: computed(() => summary.value?.settings ?? DEFAULT_SETTINGS),
    owners: computed(
      () => summary.value?.owners ?? [CRM_UNASSIGNED_OWNER]
    ),
  }
}

export function useCrmLeads() {
  const leads = useState<NucCrmLeadInterface[]>('crm-leads', () => [])
  const loaded = useState('crm-leads-loaded', () => false)
  const loading = ref(false)
  const error = ref('')

  async function load() {
    loading.value = true
    error.value = ''
    try {
      leads.value =
        (await apiGet<NucCrmLeadInterface[]>('/api/admin/crm/leads')) ?? []
      loaded.value = true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load leads'
    } finally {
      loading.value = false
    }
  }

  async function ensure() {
    if (!loaded.value) await load()
  }

  function upsert(lead: NucCrmLeadInterface) {
    const index = leads.value.findIndex((row) => row.id === lead.id)
    if (index === -1) leads.value = [lead, ...leads.value]
    else leads.value = leads.value.map((row, i) => (i === index ? lead : row))
  }

  function remove(id: string) {
    leads.value = leads.value.filter((row) => row.id !== id)
  }

  return { leads, loading, error, load, ensure, upsert, remove }
}

export function crmLeadLink(lang: string, leadId: string): string {
  return `/${lang}/crm/kanban?lead=${encodeURIComponent(leadId)}`
}

export function formatCrmDate(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString()
}

export function downloadText(
  content: string,
  filename: string,
  type = 'text/plain'
): void {
  if (typeof document === 'undefined') return
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
