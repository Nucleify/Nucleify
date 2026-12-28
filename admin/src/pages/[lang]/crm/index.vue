<template>
  <div class="crm-page">
    <AdminPageHeader
      title="CRM"
      description="Pipeline health, KPIs and the leads that need attention."
      :primary="primary"
      :more="more"
    />

    <div class="admin-filter-chips" role="group" aria-label="Period">
      <button
        v-for="option in CRM_OVERVIEW_PERIODS"
        :key="option.value"
        type="button"
        class="admin-filter-chip"
        :class="{ 'is-active': period === option.value }"
        @click="period = option.value"
      >
        {{ option.label }}
      </button>
    </div>

    <p v-if="error || summaryError" class="admin-form-error">
      {{ error || summaryError }}
    </p>
    <AdminSkeleton v-if="loading && !leads.length" height="360px" />
    <template v-else>
      <div class="crm-stats">
        <NuxtLink class="crm-stat" :to="`/${lang}/crm/kanban`">
          <span class="crm-stat-label">Leads · {{ periodLabel }}</span>
          <span class="crm-stat-value">{{ velocity.total }}</span>
          <span v-if="velocity.deltaPct !== null" class="crm-stat-hint">
            {{ velocity.deltaPct >= 0 ? '+' : '' }}{{ velocity.deltaPct }}% vs
            previous
          </span>
        </NuxtLink>
        <div class="crm-stat">
          <span class="crm-stat-label">Active pipeline</span>
          <span class="crm-stat-value">
            {{ formatCrmUsd(pipeline.activePipelineUsd) }}
          </span>
          <span class="crm-stat-hint">{{ pipeline.activeCount }} open leads</span>
        </div>
        <div class="crm-stat">
          <span class="crm-stat-label">Win rate</span>
          <span class="crm-stat-value">{{ pipeline.winRatePct }}%</span>
          <span class="crm-stat-hint">
            {{ pipeline.wonCount }} won ·
            {{ formatCrmUsd(pipeline.wonValueUsd) }}
          </span>
        </div>
        <div class="crm-stat">
          <span class="crm-stat-label">Response rate</span>
          <span class="crm-stat-value">{{ pipeline.replyRatePct }}%</span>
          <span class="crm-stat-hint">Avg score {{ pipeline.avgScore }}</span>
        </div>
        <NuxtLink
          class="crm-stat"
          :class="{ 'is-warn': overdueCount > 0 }"
          :to="`/${lang}/crm/kanban`"
        >
          <span class="crm-stat-label">Overdue replies</span>
          <span class="crm-stat-value">{{ overdueCount }}</span>
          <span class="crm-stat-hint">
            SLA {{ settings.sla.replyOverdueDays }} business day(s)
          </span>
        </NuxtLink>
        <div class="crm-stat" :class="{ 'is-warn': followupCount > 0 }">
          <span class="crm-stat-label">Follow-ups due</span>
          <span class="crm-stat-value">{{ followupCount }}</span>
          <span class="crm-stat-hint">
            Day {{ settings.sla.followupFirstDays }} /
            {{ settings.sla.followupSecondDays }}
          </span>
        </div>
      </div>

      <AdminPanel title="KPIs">
        <template #actions>
          <NuxtLink class="admin-muted" :to="`/${lang}/crm/settings?tab=kpis`">
            Edit
          </NuxtLink>
        </template>
        <p v-if="!kpis.length" class="admin-muted">No KPIs configured.</p>
        <div v-else class="crm-overview-kpis">
          <div
            v-for="row in kpis"
            :key="row.kpi.id"
            class="crm-overview-kpi"
          >
            <div class="crm-overview-kpi-head">
              <strong>{{ row.kpi.title }}</strong>
              <span
                class="admin-badge"
                :class="row.met ? 'admin-badge--ok' : 'admin-badge--warn'"
              >
                {{ row.met ? 'On track' : 'Behind' }}
              </span>
            </div>
            <span class="crm-stat-value">{{ row.formattedActual }}</span>
            <span class="admin-muted">
              {{ row.metricLabel }} · target {{ row.formattedTarget }}
            </span>
            <div class="crm-progress" :class="{ 'is-met': row.met }">
              <span :style="{ width: `${row.progressPct}%` }" />
            </div>
          </div>
        </div>
      </AdminPanel>

      <div class="crm-grid">
        <AdminPanel :title="`Lead velocity · ${periodLabel}`">
          <AdminChart
            type="bar"
            :data="velocityChartData"
            :options="barChartOptions"
            :height="220"
          />
        </AdminPanel>
        <AdminPanel title="Pipeline by stage">
          <CrmBreakdownBars :items="stageBreakdown" show-value />
        </AdminPanel>
      </div>

      <div class="crm-grid crm-grid--3">
        <AdminPanel title="Lanes">
          <CrmBreakdownBars :items="laneBreakdown" />
        </AdminPanel>
        <AdminPanel title="Lead score">
          <CrmBreakdownBars :items="tierBreakdown" />
        </AdminPanel>
        <AdminPanel title="Sizes">
          <CrmBreakdownBars :items="sizeBreakdown" show-value />
        </AdminPanel>
      </div>

      <div class="crm-grid">
        <AdminPanel title="Needs attention">
          <p v-if="!attention.length" class="admin-muted">
            Nothing overdue. Nice.
          </p>
          <ul v-else class="crm-list">
            <li v-for="row in attention" :key="row.lead.id">
              <NuxtLink :to="crmLeadLink(lang, row.lead.id)">
                {{ row.lead.name }}
                <span class="admin-muted">
                  · {{ crmStageLabel(row.lead.stage) }} · {{ row.lead.owner }}
                </span>
              </NuxtLink>
              <span class="admin-badge admin-badge--warn">{{ row.reason }}</span>
            </li>
          </ul>
        </AdminPanel>
        <AdminPanel title="Top migration pairs">
          <CrmBreakdownBars
            :items="pairsBreakdown"
            empty-label="No framework answers yet."
          />
        </AdminPanel>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { AdminAction } from '@admin'
import {
  adminApiSend,
  crmLeadLink,
  useAdminToast,
  useCrmLeads,
  useCrmSummary,
} from '@admin'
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
  crmStageLabel,
  evaluateCrmKpi,
  filterLeadsByPeriod,
  formatCrmUsd,
  getEstimateFollowupDue,
  isNextActionDue,
  isReplyOverdue,
} from 'nuc_crm'

useHead({ title: 'CRM' })

const route = useRoute()
const lang = computed(() => String(route.params.lang || 'en'))
const toast = useAdminToast()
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
      } else if (getEstimateFollowupDue(lead, now.value, settings.value.sla)) {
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

const GRID = 'rgba(255, 255, 255, 0.06)'
const TICK = '#8a8a8a'
const barChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#141414',
      borderColor: '#2a2a2a',
      borderWidth: 1,
      titleColor: '#f0f0f0',
      bodyColor: '#8a8a8a',
    },
  },
  scales: {
    x: {
      grid: { color: GRID },
      ticks: { color: TICK, maxRotation: 0, autoSkipPadding: 12 },
    },
    y: {
      beginAtZero: true,
      ticks: { color: TICK, precision: 0 },
      grid: { color: GRID },
    },
  },
}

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
              const result = await adminApiSend<{ remindersLogged: number }>(
                '/api/admin/crm/followups/check',
                'POST',
                {}
              )
              toast.success(
                `Follow-up check done: ${result?.remindersLogged ?? 0} reminders logged.`
              )
            } catch (e) {
              toast.error(e, "Couldn't run the follow-up check.")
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
</script>

<style lang="scss">
.crm-overview-kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: 1rem;
}

.crm-overview-kpi {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.8125rem;

  &-head {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
  }
}

a.crm-stat:hover {
  border-color: var(--admin-muted);
}
</style>
