import type { AdminAction } from '@admin'
import { crmLeadLink, useCrmLeads, useCrmSummary } from '@admin'
import { navigateTo, useHead, useRoute } from '#imports'
import type { NucCrmLeadInterface } from 'nuc_crm'
import { computed, onMounted, ref } from 'vue'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useCrmContactPage() {
  useHead({ title: 'CRM · Contact inbox' })

  const route = useRoute()
  const { permissions, ensure: ensureSummary } = useCrmSummary()
  const { upsert } = useCrmLeads()
  const rows = ref<Record<string, unknown>[]>([])
  const links = ref<Record<string, string>>({})
  const loading = ref(true)
  const error = ref('')
  const status = ref('all')

  const lang = computed(() => String(route.params.lang || 'en'))

  const withLeads = computed((): Record<string, unknown>[] =>
    rows.value.map((row) => ({
      ...row,
      lead: links.value[String(row.id)] ? 'In CRM' : '—',
    }))
  )

  const filtered = computed(() => {
    if (status.value === 'all') return withLeads.value
    return withLeads.value.filter(
      (row) => String(row.status || '').toLowerCase() === status.value
    )
  })

  function leadLinkForRow(row: Record<string, unknown>) {
    const leadId = links.value[String(row.id)]
    return leadId ? crmLeadLink(lang.value, leadId) : ''
  }

  async function setStatus(
    targets: Record<string, unknown>[],
    next: 'read' | 'archived'
  ) {
    for (const row of targets) {
      resolveApiHandleData(await apiRequest(`/api/admin/contact/${row.id}`, 'PATCH', {
        status: next,
      }))
    }
  }

  const primary = computed((): AdminAction[] => [
    {
      id: 'mark-all',
      label: 'Mark all read',
      disabled: !filtered.value.length,
      onClick: async () => {
        try {
          await setStatus(filtered.value, 'read')
          flashToast('Marked read.', 'success')
          await load()
        } catch (e) {
          flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't update messages. Try again."), 'error')
        }
      },
    },
  ])

  const more = computed((): AdminAction[] => [
    { id: 'refresh', label: 'Refresh', onClick: () => load() },
    {
      id: 'archive-all',
      label: 'Archive visible',
      onClick: async () => {
        try {
          await setStatus(filtered.value, 'archived')
          flashToast('Archived visible messages.', 'success')
          await load()
        } catch (e) {
          flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't archive messages. Try again."), 'error')
        }
      },
    },
  ])

  async function loadLinks() {
    try {
      links.value =
        (resolveApiHandleData<Record<string, string>>(await apiRequest<Record<string, string>>(
          '/api/admin/crm/contact'
        ))) ?? {}
    } catch {
      links.value = {}
    }
  }

  async function load() {
    loading.value = true
    error.value = ''
    try {
      const [data] = await Promise.all([
        apiRequest<Record<string, unknown>[]>('/api/admin/contact').then(resolveApiHandleData<Record<string, unknown>[]>),
        loadLinks(),
      ])
      rows.value = (data ?? []).map((row) => ({
        ...row,
        created_at: row.created_at
          ? new Date(String(row.created_at)).toLocaleString()
          : '—',
        message: String(row.message || '').slice(0, 80),
      }))
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load inbox'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't load inbox. Try refreshing."), 'error')
    } finally {
      loading.value = false
    }
  }

  async function convert(id: string) {
    try {
      const lead = resolveApiHandleData<NucCrmLeadInterface>(await apiRequest<NucCrmLeadInterface>(
        `/api/admin/crm/contact/${id}/convert`,
        'POST',
        {}
      ))
      if (!lead) return
      upsert(lead)
      links.value = { ...links.value, [id]: lead.id }
      flashToast('Lead created.', 'success')
      await navigateTo(crmLeadLink(lang.value, lead.id))
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't create the lead."), 'error')
    }
  }

  function rowActions(row: Record<string, unknown>): AdminAction[] {
    const id = String(row.id)
    const leadId = links.value[id]
    const actions: AdminAction[] = []
    if (leadId) {
      actions.push({
        id: 'open-lead',
        label: 'Open lead',
        onClick: async () => {
          await navigateTo(crmLeadLink(lang.value, leadId))
        },
      })
    } else if (permissions.value.write) {
      actions.push({
        id: 'convert',
        label: 'Convert to lead',
        onClick: () => convert(id),
      })
    }
    actions.push(
      {
        id: 'read',
        label: 'Mark read',
        onClick: async () => {
          try {
            await setStatus([row], 'read')
            flashToast('Marked read.', 'success')
            await load()
          } catch (e) {
            flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't update message. Try again."), 'error')
          }
        },
      },
      {
        id: 'archive',
        label: 'Archive',
        onClick: async () => {
          try {
            await setStatus([row], 'archived')
            flashToast('Archived.', 'success')
            await load()
          } catch (e) {
            flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't archive message. Try again."), 'error')
          }
        },
      }
    )
    return actions
  }

  onMounted(() => {
    void ensureSummary()
    void load()
  })

  return {
    rows,
    loading,
    error,
    status,
    filtered,
    leadLinkForRow,
    primary,
    more,
    rowActions,
  }
}
