<template>
  <div class="crm-page">
    <AdminPageHeader
      title="Kanban"
      description="Drag leads between stages; open a card for replies, estimates and the timeline."
      :primary="primary"
      :more="more"
    />

    <div class="crm-toolbar">
      <FieldText
        v-model="filters.search"
        class="crm-toolbar-search"
        placeholder="Search name, email, company, quote ref…"
        dense
      />
      <FieldSelect v-model="filters.lane" :options="laneOptions" />
      <FieldSelect v-model="filters.size" :options="sizeOptions" />
      <FieldSelect v-model="filters.owner" :options="ownerOptions" />
      <FieldSelect v-model="filters.source" :options="sourceOptions" />
      <FieldText v-model="filters.from" type="date" dense />
      <FieldText v-model="filters.to" type="date" dense />
    </div>
    <div class="admin-filter-chips" role="group" aria-label="Quick filters">
      <button
        type="button"
        class="admin-filter-chip"
        :class="{ 'is-active': filters.actionableOnly }"
        @click="filters.actionableOnly = !filters.actionableOnly"
      >
        Needs action
      </button>
      <button
        type="button"
        class="admin-filter-chip"
        :class="{ 'is-active': filters.duplicatesOnly }"
        @click="filters.duplicatesOnly = !filters.duplicatesOnly"
      >
        Duplicates
      </button>
      <button
        v-if="filtersActive"
        type="button"
        class="admin-filter-chip"
        @click="resetFilters"
      >
        Clear filters
      </button>
      <span class="admin-muted">
        {{ visibleLeads.length }} of {{ leads.length }} leads
      </span>
    </div>

    <p v-if="error || summaryError" class="admin-form-error">
      {{ error || summaryError }}
    </p>
    <AdminSkeleton v-if="loading && !leads.length" height="420px" />
    <AdminEmpty
      v-else-if="!leads.length"
      title="No leads yet."
      description="Contact form messages land here automatically, or add a lead by hand."
    />
    <CrmKanbanBoard
      v-else
      :leads="visibleLeads"
      :all-leads="leads"
      :sla="settings.sla"
      :can-move="permissions.write"
      @open="openLead"
      @move="onMove"
    />

    <CrmLeadDrawer
      :lead-id="activeLeadId"
      :all-leads="leads"
      :owners="owners"
      :permissions="permissions"
      :sla="settings.sla"
      :preferences="settings.preferences"
      @close="closeLead"
      @updated="upsert"
      @removed="remove"
    />
    <CrmLeadCreateDialog
      :open="showCreate"
      :owners="owners"
      @close="showCreate = false"
      @created="onCreated"
    />
    <CrmLostDialog
      :open="Boolean(pendingLost)"
      @confirm="confirmLost"
      @cancel="pendingLost = ''"
    />
  </div>
</template>

<script setup lang="ts">
import type { AdminAction } from '@admin'
import {
  adminApiSend,
  downloadText,
  useAdminToast,
  useCrmLeads,
  useCrmSummary,
} from '@admin'
import {
  buildLeadsCsv,
  CRM_EMPTY_FILTERS,
  CRM_LANES,
  CRM_SIZES,
  type CrmLostReason,
  type CrmStage,
  filterCrmLeads,
  type NucCrmLeadInterface,
} from 'nuc_crm'

useHead({ title: 'CRM · Kanban' })

const route = useRoute()
const router = useRouter()
const toast = useAdminToast()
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

const laneOptions = [
  { label: 'All lanes', value: 'all' },
  ...CRM_LANES.map((lane) => ({ label: lane, value: lane })),
]
const sizeOptions = [
  { label: 'All sizes', value: 'all' },
  { label: 'Not sized', value: 'none' },
  ...CRM_SIZES.map((size) => ({ label: size, value: size })),
]
const ownerOptions = computed(() => [
  { label: 'All owners', value: 'all' },
  ...[...new Set([...owners.value, ...leads.value.map((l) => l.owner)])].map(
    (owner) => ({ label: owner, value: owner })
  ),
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
    const updated = await adminApiSend<NucCrmLeadInterface>(
      `/api/admin/crm/leads/${id}`,
      'PATCH',
      { stage, lostReason }
    )
    if (updated) upsert(updated)
  } catch (e) {
    upsert(previous)
    toast.error(e, "Couldn't move the lead. Try again.")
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
    const result = await adminApiSend<{
      remindersLogged: number
      digestSent: boolean
      digestError: string | null
    }>('/api/admin/crm/followups/check', 'POST', {})
    toast.success(
      `Follow-up check done: ${result?.remindersLogged ?? 0} reminders logged${result?.digestSent ? ', digest sent' : ''}.`
    )
    if (result?.digestError) toast.error(result.digestError)
  } catch (e) {
    toast.error(e, "Couldn't run the follow-up check.")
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
</script>
