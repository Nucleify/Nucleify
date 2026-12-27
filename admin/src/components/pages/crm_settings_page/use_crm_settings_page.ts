import {
  adminApiGet,
  adminApiSend,
  downloadText,
  useAdminToast,
  useCrmLeads,
  useCrmSummary,
} from '@admin'
import { useHead, useRoute, useRouter } from '#imports'
import {
  buildLeadsCsv,
  knowledgeToMarkdown,
  type NucCrmKnowledgeBaseInterface,
  parseKnowledgeBase,
} from 'nuc_crm'
import { computed, onMounted, ref } from 'vue'
import { CRM_SETTINGS_TABS } from './constants'
import type { CrmSettingsTab } from './types'

export function useCrmSettingsPage() {
  useHead({ title: 'CRM · Settings' })

  const route = useRoute()
  const router = useRouter()
  const toast = useAdminToast()
  const { summary, error, ensure, applySettings, permissions, settings } =
    useCrmSummary()
  const { leads, ensure: ensureLeads } = useCrmLeads()
  const knowledge = ref<NucCrmKnowledgeBaseInterface | null>(null)

  const tab = computed<CrmSettingsTab>(() => {
    const value = String(route.query.tab ?? '')
    return CRM_SETTINGS_TABS.some((t) => t.value === value)
      ? (value as CrmSettingsTab)
      : 'general'
  })

  function setTab(value: CrmSettingsTab) {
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
      downloadText(
        buildLeadsCsv(leads.value),
        `crm-leads-${stamp}.csv`,
        'text/csv'
      )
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
      if (
        !window.confirm(
          `Replace reply knowledge with ${base.articles.length} articles?`
        )
      ) {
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

  return {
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
  }
}
