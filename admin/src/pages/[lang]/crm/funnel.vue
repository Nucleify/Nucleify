<template>
  <div class="crm-page">
    <AdminPageHeader
      title="Funnel report"
      description="Weekly inbound by lane, quote sizes and attribution (UTM source, angle, landing page, referrer)."
      :more="more"
    />

    <div class="crm-toolbar">
      <FieldText v-model="from" label="From" type="date" dense />
      <FieldText v-model="to" label="To" type="date" dense />
      <FieldSelect v-model="lane" label="Lane" :options="laneOptions" />
    </div>

    <p v-if="error" class="admin-form-error">{{ error }}</p>
    <AdminSkeleton v-if="loading && !leads.length" height="360px" />
    <template v-else>
      <div class="crm-stats">
        <div class="crm-stat">
          <span class="crm-stat-label">Leads</span>
          <span class="crm-stat-value">{{ report.total }}</span>
        </div>
        <div v-for="item in laneTotals" :key="item.lane" class="crm-stat">
          <span class="crm-stat-label">{{ item.lane }}</span>
          <span class="crm-stat-value">{{ item.count }}</span>
          <span class="crm-stat-hint">{{ item.share }}%</span>
        </div>
      </div>

      <AdminPanel title="By week" flush>
        <p v-if="!report.weekRows.length" class="admin-muted crm-funnel-empty">
          No leads in this range.
        </p>
        <div v-else class="crm-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Week of</th>
                <th v-for="name in CRM_LANES" :key="name">{{ name }}</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in report.weekRows" :key="row.week">
                <td>{{ row.week }}</td>
                <td v-for="name in CRM_LANES" :key="name">
                  {{ row.byLane[name] ?? 0 }}
                </td>
                <td>
                  <strong>{{ row.total }}</strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </AdminPanel>

      <div class="crm-grid">
        <AdminPanel title="Quote sizes">
          <CrmBreakdownBars :items="toItems(report.sizes, true)" />
        </AdminPanel>
        <AdminPanel title="UTM source">
          <CrmBreakdownBars :items="toItems(report.sources)" />
        </AdminPanel>
        <AdminPanel title="Angle">
          <CrmBreakdownBars
            :items="toItems(report.angles)"
            empty-label="No angle parameter yet."
          />
        </AdminPanel>
        <AdminPanel title="Landing page">
          <CrmBreakdownBars
            :items="toItems(report.landingPaths)"
            empty-label="No landing paths recorded."
          />
        </AdminPanel>
        <AdminPanel title="Referrer">
          <CrmBreakdownBars
            :items="toItems(report.referrers)"
            empty-label="No referrers recorded."
          />
        </AdminPanel>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { AdminAction } from '@admin'
import { downloadText, useCrmLeads } from '@admin'
import {
  CRM_LANES,
  CRM_SIZE_COLORS,
  funnelReport,
  sortedCounts,
} from 'nuc_crm'

useHead({ title: 'CRM · Funnel report' })

const { leads, loading, error, load } = useCrmLeads()

const from = ref('')
const to = ref('')
const lane = ref('all')

const laneOptions = [
  { label: 'All lanes', value: 'all' },
  ...CRM_LANES.map((name) => ({ label: name, value: name })),
]

const rangeLeads = computed(() =>
  leads.value.filter((lead) => {
    const day = lead.created_at.slice(0, 10)
    if (from.value && day < from.value) return false
    if (to.value && day > to.value) return false
    return lane.value === 'all' || lead.lane === lane.value
  })
)

const report = computed(() => funnelReport(rangeLeads.value))

const laneTotals = computed(() => {
  const total = report.value.total
  return CRM_LANES.map((name) => {
    const count = rangeLeads.value.filter((lead) => lead.lane === name).length
    return {
      lane: name,
      count,
      share: total ? Math.round((count / total) * 100) : 0,
    }
  })
})

function toItems(map: Record<string, number>, keepOrder = false) {
  const entries = keepOrder ? Object.entries(map) : sortedCounts(map)
  const total = entries.reduce((sum, [, count]) => sum + count, 0)
  return entries.slice(0, 12).map(([key, count]) => ({
    key,
    label: key,
    count,
    sharePct: total ? Math.round((count / total) * 100) : 0,
    color: CRM_SIZE_COLORS[key as keyof typeof CRM_SIZE_COLORS] ?? '#22c55e',
  }))
}

function exportCsv() {
  const header = ['week', ...CRM_LANES, 'total'].join(',')
  const rows = report.value.weekRows.map((row) =>
    [row.week, ...CRM_LANES.map((name) => row.byLane[name] ?? 0), row.total].join(
      ','
    )
  )
  downloadText(
    [header, ...rows].join('\n'),
    `crm-funnel-${new Date().toISOString().slice(0, 10)}.csv`,
    'text/csv'
  )
}

const more = computed((): AdminAction[] => [
  { id: 'refresh', label: 'Refresh', onClick: () => load() },
  {
    id: 'csv',
    label: 'Export weeks as CSV',
    disabled: !report.value.weekRows.length,
    onClick: exportCsv,
  },
])

onMounted(() => {
  void load()
})
</script>

<style lang="scss">
.crm-funnel-empty {
  padding: 1rem;
}
</style>
