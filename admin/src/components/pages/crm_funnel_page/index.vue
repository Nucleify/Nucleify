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
import { CRM_LANES } from '@shared_modules'
import { CRM_FUNNEL_LANE_OPTIONS as laneOptions } from './constants'
import { useCrmFunnelPage } from './use_crm_funnel_page'

const {
  leads,
  loading,
  error,
  from,
  to,
  lane,
  report,
  laneTotals,
  toItems,
  more,
} = useCrmFunnelPage()
</script>

<style lang="scss" src="./_index.scss" />
