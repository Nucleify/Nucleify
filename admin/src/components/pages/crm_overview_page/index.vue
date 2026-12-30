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
import { crmLeadLink } from '@admin'
import { CRM_OVERVIEW_PERIODS, crmStageLabel, formatCrmUsd } from '@shared_modules'
import { CRM_OVERVIEW_BAR_CHART_OPTIONS as barChartOptions } from './constants'
import { useCrmOverviewPage } from './use_crm_overview_page'

const {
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
} = useCrmOverviewPage()
</script>

<style lang="scss" src="./_index.scss" />
