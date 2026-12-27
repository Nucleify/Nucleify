<template>
  <div>
    <div v-if="showToolbar" class="admin-list-toolbar">
      <div v-if="searchable" class="admin-list-toolbar-search">
        <FieldText
          :model-value="search"
          label="Search"
          dense
          :placeholder="searchPlaceholder"
          @update:model-value="onSearch"
        />
      </div>
      <div v-if="statusFilters.length" class="admin-filter-chips">
        <button
          v-for="chip in statusFilters"
          :key="chip.value"
          type="button"
          class="admin-filter-chip"
          :class="{ 'is-active': status === chip.value }"
          @click="setStatus(chip.value)"
        >
          {{ chip.label }}
        </button>
      </div>
      <AdminOverflowMenu
        v-if="screenMore.length"
        class="admin-list-toolbar-options"
        :actions="screenMore"
        label="Screen options"
        icon="options"
      />
      <slot name="toolbar" />
    </div>

    <div v-if="showScreenOptions" class="admin-screen-options">
      <FieldCheckbox
        v-for="col in allColumns"
        :key="col.key"
        :label="col.label"
        :checked="visibleKeys.includes(col.key)"
        @update:checked="toggleColumn(col.key, $event)"
      />
      <label class="admin-form-field" style="min-width: 8rem">
        <span class="admin-form-label">Per page</span>
        <select v-model.number="perPageLocal" class="admin-cmdk-input">
          <option :value="10">10</option>
          <option :value="25">25</option>
          <option :value="50">50</option>
          <option :value="100">100</option>
        </select>
      </label>
    </div>

    <div v-if="selectable && selectedIds.length" class="admin-bulk-bar">
      <span class="admin-muted">{{ selectedIds.length }} selected</span>
      <nui-button
        v-for="action in bulkActions"
        :key="action.id"
        type="button"
        size="small"
        :variant="action.variant || 'outlined'"
        :label="action.label"
        @click="action.onClick"
      />
      <nui-button
        type="button"
        size="small"
        variant="outlined"
        label="Clear"
        @click="selectedIds = []"
      />
    </div>

    <div
      class="admin-panel admin-panel--flush"
      :aria-busy="loading ? 'true' : undefined"
    >
      <table class="admin-table">
        <thead>
          <tr>
            <th v-if="selectable" class="admin-table-check">
              <nui-checkbox
                v-if="!loading"
                :key="`all-${allVisibleSelected}-${someVisibleSelected}-${pageRows.length}`"
                size="small"
                :checked.prop="allVisibleSelected"
                :indeterminate.prop="someVisibleSelected && !allVisibleSelected"
                aria-label="Select all"
                @change="onToggleAll"
              />
              <AdminSkeleton
                v-else
                variant="icon"
                width="1rem"
                height="1rem"
              />
            </th>
            <th
              v-for="col in visibleColumns"
              :key="col.key"
              @click="!loading && col.sortable ? emitSort(col.key) : undefined"
              :style="col.sortable && !loading ? 'cursor:pointer' : undefined"
            >
              {{ col.label }}
              <span v-if="!loading && sortKey === col.key" class="admin-muted">
                {{ sortDir === 'asc' ? '↑' : '↓' }}
              </span>
            </th>
            <th v-if="hasRowActions" class="admin-table-actions" />
          </tr>
        </thead>
        <tbody>
          <template v-if="loading">
            <tr
              v-for="r in skeletonRowCount"
              :key="`sk-${r}`"
              class="admin-list-skeleton-row"
            >
              <td v-if="selectable" class="admin-table-check">
                <AdminSkeleton variant="icon" width="1rem" height="1rem" />
              </td>
              <td v-for="(col, i) in visibleColumns" :key="`sk-${r}-${col.key}`">
                <AdminSkeleton
                  variant="text"
                  :width="skeletonCellWidth(r, i)"
                />
              </td>
              <td v-if="hasRowActions" class="admin-table-actions">
                <AdminSkeleton
                  variant="icon"
                  width="var(--admin-icon-btn)"
                  height="var(--admin-icon-btn)"
                />
              </td>
            </tr>
          </template>
          <template v-else>
            <tr v-for="row in pageRows" :key="rowKey(row)">
              <td v-if="selectable" class="admin-table-check">
                <nui-checkbox
                  :key="`row-${rowKey(row)}-${selectedIds.includes(rowKey(row))}`"
                  size="small"
                  :checked.prop="selectedIds.includes(rowKey(row))"
                  :aria-label="`Select ${cell(row, visibleColumns[0]?.key || 'id')}`"
                  @change="onToggleOne(rowKey(row), $event)"
                />
              </td>
              <td v-for="col in visibleColumns" :key="col.key">
                <NuxtLink
                  v-if="col.link && rowLink(row)"
                  :to="rowLink(row)!"
                >
                  {{ cell(row, col.key) }}
                </NuxtLink>
                <span
                  v-else-if="col.badge"
                  class="admin-badge"
                  :class="badgeClass(row, col.key)"
                >
                  {{ cell(row, col.key) }}
                </span>
                <span v-else :class="{ 'admin-muted': col.muted }">
                  {{ cell(row, col.key) }}
                </span>
              </td>
              <td v-if="hasRowActions" class="admin-table-actions">
                <AdminRowActions :actions="rowActionsFor?.(row) ?? []" />
              </td>
            </tr>
          </template>
        </tbody>
      </table>
      <AdminEmpty
        v-if="!loading && !filteredRows.length"
        :title="emptyLabel"
        :description="emptyDescription"
      >
        <slot name="empty" />
      </AdminEmpty>
    </div>

    <div
      v-if="!loading && filteredRows.length > perPageLocal"
      class="admin-list-footer"
    >
      <span class="admin-muted">
        {{ filteredRows.length }} items · page {{ page }} /
        {{ totalPages }}
      </span>
      <div class="admin-actions">
        <nui-button
          type="button"
          size="small"
          variant="outlined"
          label="Prev"
          :disabled.prop="page <= 1"
          @click="page = Math.max(1, page - 1)"
        />
        <nui-button
          type="button"
          size="small"
          variant="outlined"
          label="Next"
          :disabled.prop="page >= totalPages"
          @click="page = Math.min(totalPages, page + 1)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { COLLECTION_LIST_DEFAULTS } from './constants'
import type { CollectionListEmit, CollectionListProps } from './types'
import { useCollectionList } from './utils'

export type { CollectionColumn } from './types'

const props = withDefaults(
  defineProps<CollectionListProps>(),
  COLLECTION_LIST_DEFAULTS
)

const emit = defineEmits<CollectionListEmit>()

const {
  search,
  status,
  selectedIds,
  page,
  sortKey,
  sortDir,
  showScreenOptions,
  perPageLocal,
  visibleKeys,
  allColumns,
  visibleColumns,
  hasRowActions,
  skeletonRowCount,
  screenMore,
  filteredRows,
  totalPages,
  pageRows,
  allVisibleSelected,
  someVisibleSelected,
  skeletonCellWidth,
  toggleColumn,
  rowKey,
  rowLink,
  cell,
  badgeClass,
  clearSelection,
  onSearch,
  setStatus,
  emitSort,
  onToggleOne,
  onToggleAll,
} = useCollectionList(props, emit)
</script>
