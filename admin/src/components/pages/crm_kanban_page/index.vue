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
import {
  CRM_KANBAN_LANE_OPTIONS as laneOptions,
  CRM_KANBAN_SIZE_OPTIONS as sizeOptions,
} from './constants'
import { useCrmKanbanPage } from './use_crm_kanban_page'

const {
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
} = useCrmKanbanPage()
</script>
