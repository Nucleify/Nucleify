<template>
  <div class="admin-list-skeleton" aria-busy="true" aria-label="Loading list">
    <div v-if="showToolbar" class="admin-list-toolbar">
      <div v-if="searchable" class="admin-list-toolbar-search">
        <div class="admin-form-field">
          <AdminSkeleton variant="label" width="3.25rem" />
          <AdminSkeleton variant="input" />
        </div>
      </div>
      <div
        v-if="chipCount > 0"
        class="admin-filter-chips"
        style="margin-bottom: 0"
      >
        <AdminSkeleton
          v-for="(w, i) in chipWidths"
          :key="`chip-${i}`"
          variant="chip"
          :width="w"
        />
      </div>
      <AdminSkeleton
        v-if="options"
        class="admin-list-toolbar-options"
        variant="button"
        width="7.25rem"
      />
    </div>

    <div class="admin-panel admin-panel--flush">
      <table class="admin-table">
        <thead>
          <tr>
            <th v-if="selectable" class="admin-table-check">
              <AdminSkeleton variant="icon" width="1rem" height="1rem" />
            </th>
            <th v-for="(w, i) in headerWidths" :key="`h-${i}`">
              <AdminSkeleton variant="text" :width="w" />
            </th>
            <th v-if="rowActions" class="admin-table-actions">
              <span class="admin-list-skeleton-sr" />
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="`r-${r}`">
            <td v-if="selectable" class="admin-table-check">
              <AdminSkeleton variant="icon" width="1rem" height="1rem" />
            </td>
            <td v-for="(w, i) in cellWidths(r)" :key="`c-${r}-${i}`">
              <AdminSkeleton variant="text" :width="w" />
            </td>
            <td v-if="rowActions" class="admin-table-actions">
              <AdminSkeleton variant="icon" width="1.75rem" height="1.75rem" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="pagination" class="admin-list-footer">
      <AdminSkeleton variant="text" width="9.5rem" />
      <div class="admin-actions">
        <AdminSkeleton variant="button" width="3.25rem" />
        <AdminSkeleton variant="button" width="3.25rem" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LIST_SKELETON_DEFAULTS } from './constants'
import { useListSkeleton } from './utils'

const props = withDefaults(
  defineProps<{
    searchable?: boolean
    /** Number of status/filter chips in the toolbar. */
    chipCount?: number
    /** Show Screen options control. */
    options?: boolean
    /** Table column count (excluding checkbox / actions). */
    columns?: number
    rows?: number
    selectable?: boolean
    rowActions?: boolean
    pagination?: boolean
  }>(),
  LIST_SKELETON_DEFAULTS
)

const { chipWidths, headerWidths, showToolbar, cellWidths } =
  useListSkeleton(props)
</script>

<style lang="scss" src="./_index.scss" />
