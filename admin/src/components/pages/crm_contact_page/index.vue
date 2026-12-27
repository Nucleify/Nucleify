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
import {
  CRM_CONTACT_COLUMNS as columns,
  CRM_CONTACT_STATUS_FILTERS as statusFilters,
} from './constants'
import { useCrmContactPage } from './use_crm_contact_page'

const {
  rows,
  loading,
  error,
  status,
  filtered,
  leadLinkForRow,
  primary,
  more,
  rowActions,
} = useCrmContactPage()
</script>
