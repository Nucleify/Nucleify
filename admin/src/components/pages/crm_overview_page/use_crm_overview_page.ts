import type { AdminAction } from '@admin'
import { useCrmLeads, useCrmSummary } from '@admin'
import { navigateTo, useHead, useRoute } from '#imports'
import {
  buildLaneBreakdown,
  buildMigrationPairsBreakdown,
  buildPipelineSummary,
  buildSizeBreakdown,
  buildStageBreakdown,
  buildTierBreakdown,
  buildVelocitySeries,
  CRM_OVERVIEW_PERIODS,
  type CrmOverviewPeriod,
  evaluateCrmKpi,
  filterLeadsByPeriod,
  getEstimateFollowupDue,
  isNextActionDue,
  isReplyOverdue,
} from 'nuc_crm'
import { computed, onMounted, ref } from 'vue'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useCrmOverviewPage() {
  useHead({ title: 'CRM' })

  const route = useRoute()
  const lang = computed(() => String(route.params.lang || 'en'))
  const {
    permissions,
    settings,
    ensure: ensureSummary,
    refresh: refreshSummary,
    error: summaryError,
  } = useCrmSummary()
  const { leads, loading, error, load } = useCrmLeads()

  const period = ref<CrmOverviewPeriod>('14d')
  const now = ref(new Date())

  const periodLabel = computed(
    () =>
      CRM_OVERVIEW_PERIODS.find((p) => p.value === period.value)?.label ?? ''
  )
  const periodLeads = computed(() =>
    filterLeadsByPeriod(leads.value, period.value, now.value)
  )
  const velocity = computed(() =>
    buildVelocitySeries(leads.value, period.value, now.value)
  )
  const pipeline = computed(() => buildPipelineSummary(periodLeads.value))
  const stageBreakdown = computed(() => buildStageBreakdown(periodLeads.value))
  const laneBreakdown = computed(() => buildLaneBreakdown(periodLeads.value))
  const tierBreakdown = computed(() => buildTierBreakdown(periodLeads.value))
  const sizeBreakdown = computed(() => buildSizeBreakdown(periodLeads.value))
  const pairsBreakdown = computed(() =>
    buildMigrationPairsBreakdown(periodLeads.value)
  )

  const overdueCount = computed(
    () =>
      leads.value.filter((lead) =>
        isReplyOverdue(lead, now.value, settings.value.sla)
      ).length
  )
  const followupCount = computed(
    () =>
      leads.value.filter(
        (lead) =>
          getEstimateFollowupDue(lead, now.value, settings.value.sla) !== null
      ).length
  )

  const kpis = computed(() =>
    settings.value.kpis.map((kpi) =>
      evaluateCrmKpi(kpi, leads.value, now.value, settings.value.sla)
    )
  )

  const attention = computed(() =>
    leads.value
      .map((lead) => {
        let reason = ''
        if (isReplyOverdue(lead, now.value, settings.value.sla)) {
          reason = 'Reply overdue'
        } else if (
          getEstimateFollowupDue(lead, now.value, settings.value.sla)
        ) {
          reason = 'Follow-up due'
        } else if (isNextActionDue(lead, now.value)) {
          reason = 'Next action due'
        }
        return { lead, reason }
      })
      .filter((row) => row.reason)
      .slice(0, 10)
  )

  const velocityChartData = computed(() => ({
    labels: velocity.value.points.map((p) => p.label),
    datasets: [
      {
        label: 'Leads',
        data: velocity.value.points.map((p) => p.count),
        backgroundColor: 'rgba(34, 197, 94, 0.55)',
        borderColor: '#22c55e',
        borderWidth: 1,
      },
    ],
  }))

  const primary = computed((): AdminAction[] => [
    {
      id: 'kanban',
      label: 'Open kanban',
      onClick: async () => {
        await navigateTo(`/${lang.value}/crm/kanban`)
      },
    },
  ])

  const more = computed((): AdminAction[] => [
    {
      id: 'refresh',
      label: 'Refresh',
      onClick: async () => {
        now.value = new Date()
        await Promise.all([load(), refreshSummary()])
      },
    },
    ...(permissions.value.write
      ? [
          {
            id: 'followups',
            label: 'Run follow-up check',
            onClick: async () => {
              try {
                const result = resolveApiHandleData<{
                  remindersLogged: number
                }>(await apiRequest<{
                  remindersLogged: number
                }>('/api/admin/crm/followups/check', 'POST', {}))
                flashToast(`Follow-up check done: ${result?.remindersLogged ?? 0} reminders logged.`, 'success')
              } catch (e) {
                flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't run the follow-up check."), 'error')
              }
            },
          },
        ]
      : []),
  ])

  onMounted(async () => {
    const summary = await ensureSummary()
    if (summary?.settings.preferences.chartPeriod) {
      period.value = summary.settings.preferences.chartPeriod
    }
    await load()
  })

  return {
    lang,
    settings,
    summaryError,
    leads,
    loading,
    error,
    period,
    periodLabel,
    velocity,
    pipeline,
    stageBreakdown,
    laneBreakdown,
    tierBreakdown,
    sizeBreakdown,
    pairsBreakdown,
    overdueCount,
    followupCount,
    kpis,
    attention,
    velocityChartData,
    primary,
    more,
  }
}
