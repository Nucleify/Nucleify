<template>
  <div class="crm-page">
    <AdminPageHeader
      title="Contact inbox"
      description="Submissions from the public contact form. New submissions also open a lead in New."
      :primary="primary"
      :more="more"
    />
    <div class="admin-filter-chips" role="group" aria-label="Filter inbox">
      <button
        v-for="chip in statusFilters"
        :key="chip.value"
        type="button"
        class="admin-filter-chip"
        :class="{ 'is-active': status === chip.value }"
        @click="status = chip.value"
      >
        <nui-icon :icon="chip.icon" width="1.05em" height="1.05em" />
        <span>{{ chip.label }}</span>
      </button>
    </div>
    <p v-if="error" class="admin-form-error">{{ error }}</p>
    <CollectionList
      :loading="loading"
      :columns="columns"
      :rows="filtered"
      :row-actions-for="rowActions"
      :link-for-row="leadLinkForRow"
      searchable
      storage-key="contact"
      empty-label="No submissions yet."
    />
  </div>
</template>

<script setup lang="ts">
import type { AdminAction } from '@admin'
import {
  adminApiGet,
  adminApiSend,
  crmLeadLink,
  useAdminToast,
  useCrmLeads,
  useCrmSummary,
} from '@admin'
import type { NucCrmLeadInterface } from 'nuc_crm'

useHead({ title: 'CRM · Contact inbox' })

const route = useRoute()
const toast = useAdminToast()
const { permissions, ensure: ensureSummary } = useCrmSummary()
const { upsert } = useCrmLeads()
const rows = ref<Record<string, unknown>[]>([])
const links = ref<Record<string, string>>({})
const loading = ref(true)
const error = ref('')
const status = ref('all')

const lang = computed(() => String(route.params.lang || 'en'))

const statusFilters = [
  { label: 'All', value: 'all', icon: 'mdi:inbox-outline' },
  { label: 'New', value: 'new', icon: 'mdi:email-outline' },
  { label: 'Read', value: 'read', icon: 'mdi:email-open-outline' },
  { label: 'Archived', value: 'archived', icon: 'mdi:archive-outline' },
]

const columns = [
  { key: 'email', label: 'Email' },
  { key: 'name', label: 'Name', muted: true },
  { key: 'type', label: 'Type', muted: true },
  { key: 'status', label: 'Status', badge: true },
  { key: 'lead', label: 'Lead', muted: true },
  { key: 'message', label: 'Message', muted: true },
  { key: 'created_at', label: 'When', muted: true },
]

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
    await adminApiSend(`/api/admin/contact/${row.id}`, 'PATCH', {
      status: next,
    })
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
        toast.success('Marked read.')
        await load()
      } catch (e) {
        toast.error(e, "Couldn't update messages. Try again.")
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
        toast.success('Archived visible messages.')
        await load()
      } catch (e) {
        toast.error(e, "Couldn't archive messages. Try again.")
      }
    },
  },
])

async function loadLinks() {
  try {
    links.value =
      (await adminApiGet<Record<string, string>>('/api/admin/crm/contact')) ??
      {}
  } catch {
    links.value = {}
  }
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [data] = await Promise.all([
      adminApiGet<Record<string, unknown>[]>('/api/admin/contact'),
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
    toast.error(e, "Couldn't load inbox. Try refreshing.")
  } finally {
    loading.value = false
  }
}

async function convert(id: string) {
  try {
    const lead = await adminApiSend<NucCrmLeadInterface>(
      `/api/admin/crm/contact/${id}/convert`,
      'POST',
      {}
    )
    if (!lead) return
    upsert(lead)
    links.value = { ...links.value, [id]: lead.id }
    toast.success('Lead created.')
    await navigateTo(crmLeadLink(lang.value, lead.id))
  } catch (e) {
    toast.error(e, "Couldn't create the lead.")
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
          toast.success('Marked read.')
          await load()
        } catch (e) {
          toast.error(e, "Couldn't update message. Try again.")
        }
      },
    },
    {
      id: 'archive',
      label: 'Archive',
      onClick: async () => {
        try {
          await setStatus([row], 'archived')
          toast.success('Archived.')
          await load()
        } catch (e) {
          toast.error(e, "Couldn't archive message. Try again.")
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
</script>
