import type { AdminAction } from '@admin'
import { downloadText, useCrmLeads, useCrmSummary } from '@admin'
import { useHead, useRoute, useRouter } from '#imports'
import {
  buildLeadsCsv,
  CRM_EMPTY_FILTERS,
  type CrmLostReason,
  type CrmStage,
  filterCrmLeads,
  type NucCrmLeadInterface,
} from 'nuc_crm'
import { computed, onMounted, reactive, ref } from 'vue'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useCrmKanbanPage() {
  useHead({ title: 'CRM · Kanban' })

  const route = useRoute()
  const router = useRouter()
  const {
    permissions,
    settings,
    owners,
    ensure: ensureSummary,
    refresh: refreshSummary,
    error: summaryError,
  } = useCrmSummary()
  const { leads, loading, error, load, upsert, remove } = useCrmLeads()

  const filters = reactive({ ...CRM_EMPTY_FILTERS })
  const showCreate = ref(false)
  const pendingLost = ref('')

  const activeLeadId = computed(() =>
    typeof route.query.lead === 'string' ? route.query.lead : ''
  )

  const visibleLeads = computed(() =>
    filterCrmLeads(leads.value, filters, { sla: settings.value.sla })
  )

  const filtersActive = computed(() =>
    Object.entries(CRM_EMPTY_FILTERS).some(
      ([key, value]) => filters[key as keyof typeof filters] !== value
    )
  )

  const ownerOptions = computed(() => [
    { label: 'All owners', value: 'all' },
    ...[
      ...new Set([...owners.value, ...leads.value.map((l) => l.owner)]),
    ].map((owner) => ({ label: owner, value: owner })),
  ])
  const sourceOptions = computed(() => [
    { label: 'All sources', value: 'all' },
    ...[
      ...new Set(leads.value.map((lead) => lead.utm?.utm_source || 'none')),
    ].map((source) => ({ label: source, value: source })),
  ])

  function resetFilters() {
    Object.assign(filters, CRM_EMPTY_FILTERS)
  }

  function openLead(id: string) {
    void router.replace({ query: { ...route.query, lead: id } })
  }

  function closeLead() {
    const { lead: _lead, ...query } = route.query
    void router.replace({ query })
  }

  function onCreated(lead: NucCrmLeadInterface) {
    showCreate.value = false
    upsert(lead)
    openLead(lead.id)
  }

  async function moveStage(
    id: string,
    stage: CrmStage,
    lostReason: CrmLostReason | null = null
  ) {
    const lead = leads.value.find((row) => row.id === id)
    if (!lead) return
    const previous = { ...lead }
    upsert({ ...lead, stage, lost_reason: lostReason })
    try {
      const updated = resolveApiHandleData<NucCrmLeadInterface>(await apiRequest<NucCrmLeadInterface>(
        `/api/admin/crm/leads/${id}`,
        'PATCH',
        { stage, lostReason }
      ))
      if (updated) upsert(updated)
    } catch (e) {
      upsert(previous)
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't move the lead. Try again."), 'error')
    }
  }

  function onMove(id: string, stage: CrmStage) {
    if (stage === 'lost') {
      pendingLost.value = id
      return
    }
    void moveStage(id, stage)
  }

  function confirmLost(reason: CrmLostReason) {
    const id = pendingLost.value
    pendingLost.value = ''
    if (id) void moveStage(id, 'lost', reason)
  }

  async function runFollowupCheck() {
    try {
      const result = resolveApiHandleData<{
        remindersLogged: number
        digestSent: boolean
        digestError: string | null
      }>(await apiRequest<{
        remindersLogged: number
        digestSent: boolean
        digestError: string | null
      }>('/api/admin/crm/followups/check', 'POST', {}))
      flashToast(`Follow-up check done: ${result?.remindersLogged ?? 0} reminders logged${result?.digestSent ? ', digest sent' : ''}.`, 'success')
      if (result?.digestError) flashToast(result.digestError, 'error')
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't run the follow-up check."), 'error')
    }
  }

  const primary = computed((): AdminAction[] =>
    permissions.value.write
      ? [
          {
            id: 'add',
            label: 'Add lead',
            onClick: () => {
              showCreate.value = true
            },
          },
        ]
      : []
  )

  const more = computed((): AdminAction[] => [
    {
      id: 'refresh',
      label: 'Refresh',
      onClick: async () => {
        await Promise.all([load(), refreshSummary()])
      },
    },
    {
      id: 'csv',
      label: 'Export visible as CSV',
      disabled: !visibleLeads.value.length,
      onClick: () =>
        downloadText(
          buildLeadsCsv(visibleLeads.value),
          `crm-leads-${new Date().toISOString().slice(0, 10)}.csv`,
          'text/csv'
        ),
    },
    ...(permissions.value.write
      ? [
          {
            id: 'followups',
            label: 'Run follow-up check',
            onClick: runFollowupCheck,
          },
        ]
      : []),
  ])

  onMounted(() => {
    void ensureSummary()
    void load()
  })

  return {
    permissions,
    settings,
    owners,
    summaryError,
    leads,
    loading,
    error,
    upsert,
    remove,
    filters,
    showCreate,
    pendingLost,
    activeLeadId,
    visibleLeads,
    filtersActive,
    ownerOptions,
    sourceOptions,
    resetFilters,
    openLead,
    closeLead,
    onCreated,
    onMove,
    confirmLost,
    primary,
    more,
  }
}
