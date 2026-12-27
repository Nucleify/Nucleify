import type { AdminAction } from '@admin'
import { downloadText, useCrmLeads } from '@admin'
import { useHead } from '#imports'
import { CRM_LANES, CRM_SIZE_COLORS, funnelReport, sortedCounts } from 'nuc_crm'
import { computed, onMounted, ref } from 'vue'

export function useCrmFunnelPage() {
  useHead({ title: 'CRM · Funnel report' })

  const { leads, loading, error, load } = useCrmLeads()

  const from = ref('')
  const to = ref('')
  const lane = ref('all')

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
      const count = rangeLeads.value.filter(
        (lead) => lead.lane === name
      ).length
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
      color:
        CRM_SIZE_COLORS[key as keyof typeof CRM_SIZE_COLORS] ?? '#22c55e',
    }))
  }

  function exportCsv() {
    const header = ['week', ...CRM_LANES, 'total'].join(',')
    const rows = report.value.weekRows.map((row) =>
      [
        row.week,
        ...CRM_LANES.map((name) => row.byLane[name] ?? 0),
        row.total,
      ].join(',')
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

  return {
    leads,
    loading,
    error,
    from,
    to,
    lane,
    rangeLeads,
    report,
    laneTotals,
    toItems,
    more,
  }
}
