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
import { skeletonCellWidth as skeletonCellWidthUtil, toggleColumn as toggleColumnUtil, checkboxChecked as checkboxCheckedUtil, rowKey as rowKeyUtil, rowLink as rowLinkUtil, cell as cellUtil, badgeClass as badgeClassUtil, clearSelection as clearSelectionUtil, onSearch as onSearchUtil, setStatus as setStatusUtil, emitSort as emitSortUtil, onToggleOne as onToggleOneUtil, onToggleAll as onToggleAllUtil } from './utils'
import type { AdminAction } from '../../../types/actions'

export type CollectionColumn = {
  key: string
  label: string
  link?: boolean
  badge?: boolean
  muted?: boolean
  sortable?: boolean
}

const props = withDefaults(
  defineProps<{
    columns: CollectionColumn[]
    rows: Record<string, unknown>[]
    rowIdKey?: string
    linkForRow?: (row: Record<string, unknown>) => string
    emptyLabel?: string
    emptyDescription?: string
    searchable?: boolean
    searchPlaceholder?: string
    statusFilters?: { label: string; value: string }[]
    selectable?: boolean
    selected?: string[]
    bulkActions?: AdminAction[]
    rowActionsFor?: (row: Record<string, unknown>) => AdminAction[]
    storageKey?: string
    showToolbar?: boolean
    perPage?: number
    /** Keep toolbar/headers mounted; only pulse table body. */
    loading?: boolean
    /** Skeleton body rows while loading (defaults to a stable mid count). */
    skeletonRows?: number
  }>(),
  {
    rowIdKey: 'id',
    linkForRow: undefined,
    emptyLabel: 'No documents yet.',
    emptyDescription: '',
    searchable: false,
    searchPlaceholder: 'Search…',
    statusFilters: () => [],
    selectable: false,
    selected: undefined,
    bulkActions: () => [],
    rowActionsFor: undefined,
    storageKey: '',
    showToolbar: true,
    perPage: 25,
    loading: false,
    skeletonRows: 6,
  }
)

const emit = defineEmits<{
  search: [value: string]
  'update:status': [value: string]
  'update:selected': [ids: string[]]
}>()

const search = ref('')

const status = ref(props.statusFilters[0]?.value ?? 'all')

const selectedIds = ref<string[]>([...(props.selected ?? [])])

const page = ref(1)

const sortKey = ref('')

const sortDir = ref<'asc' | 'desc'>('desc')

const showScreenOptions = ref(false)

const perPageLocal = ref(props.perPage)

const visibleKeys = ref(props.columns.map((c) => c.key))

const allColumns = computed(() => props.columns)

const visibleColumns = computed(() =>
  props.columns.filter((c) => visibleKeys.value.includes(c.key))
)

const hasRowActions = computed(
  () => typeof props.rowActionsFor === 'function'
)

const skeletonRowCount = computed(() =>
  Math.max(1, Math.min(props.skeletonRows, props.perPage))
)

const SKELETON_CELL = [
  ['42%', '28%', '18%', '22%', '30%', '24%'],
  ['56%', '20%', '14%', '26%', '24%', '18%'],
  ['48%', '32%', '16%', '20%', '34%', '22%'],
  ['62%', '18%', '12%', '18%', '28%', '16%'],
  ['38%', '26%', '20%', '24%', '22%', '30%'],
  ['50%', '22%', '15%', '28%', '26%', '20%'],
]

const screenMore = computed((): AdminAction[] => [
  {
    id: 'screen',
    label: showScreenOptions.value ? 'Hide screen options' : 'Screen options',
    onClick: () => {
      showScreenOptions.value = !showScreenOptions.value
    },
  },
  {
    id: 'export',
    label: 'Export JSON (visible)',
    onClick: () => {
      const blob = new Blob([JSON.stringify(pageRows.value, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'export.json'
      a.click()
      URL.revokeObjectURL(url)
    },
  },
])

const filteredRows = computed(() => {
  let list = [...props.rows]
  if (status.value && status.value !== 'all') {
    list = list.filter(
      (row) => String(row.status || '').toLowerCase() === status.value
    )
  }
  const q = search.value.trim().toLowerCase()
  if (q) {
    list = list.filter((row) =>
      Object.values(row).some((v) => String(v ?? '').toLowerCase().includes(q))
    )
  }
  if (sortKey.value) {
    const key = sortKey.value
    list.sort((a, b) => {
      const av = String(a[key] ?? '')
      const bv = String(b[key] ?? '')
      return sortDir.value === 'asc'
        ? av.localeCompare(bv)
        : bv.localeCompare(av)
    })
  }
  return list
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredRows.value.length / perPageLocal.value))
)

const pageRows = computed(() => {
  const start = (page.value - 1) * perPageLocal.value
  return filteredRows.value.slice(start, start + perPageLocal.value)
})

const allVisibleSelected = computed(
  () =>
    pageRows.value.length > 0 &&
    pageRows.value.every((row) => selectedIds.value.includes(rowKey(row)))
)

const someVisibleSelected = computed(() =>
  pageRows.value.some((row) => selectedIds.value.includes(rowKey(row)))
)

const ctx: Record<string, any> = {
  props,
  emit,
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
  SKELETON_CELL,
  screenMore,
  filteredRows,
  totalPages,
  pageRows,
  allVisibleSelected,
  someVisibleSelected,
  skeletonCellWidth,
  toggleColumn,
  checkboxChecked,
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
}

function skeletonCellWidth(row: number, col: number) {
  return skeletonCellWidthUtil(ctx, row, col)
}

function toggleColumn(key: string, checked?: boolean) {
  return toggleColumnUtil(ctx, key, checked)
}

function checkboxChecked(event: Event) {
  return checkboxCheckedUtil(ctx, event)
}

function rowKey(row: Record<string, unknown>) {
  return rowKeyUtil(ctx, row)
}

function rowLink(row: Record<string, unknown>) {
  return rowLinkUtil(ctx, row)
}

function cell(row: Record<string, unknown>, key: string) {
  return cellUtil(ctx, row, key)
}

function badgeClass(row: Record<string, unknown>, key: string) {
  return badgeClassUtil(ctx, row, key)
}

function clearSelection() {
  return clearSelectionUtil(ctx)
}

function onSearch(value: string) {
  return onSearchUtil(ctx, value)
}

function setStatus(value: string) {
  return setStatusUtil(ctx, value)
}

function emitSort(key: string) {
  return emitSortUtil(ctx, key)
}

function onToggleOne(id: string, event: Event) {
  return onToggleOneUtil(ctx, id, event)
}

function onToggleAll(event: Event) {
  return onToggleAllUtil(ctx, event)
}

onMounted(() => {
  if (!props.storageKey || !import.meta.client) return
  try {
    const raw = localStorage.getItem(`admin-list:${props.storageKey}`)
    if (!raw) return
    const parsed = JSON.parse(raw) as {
      visibleKeys?: string[]
      perPage?: number
    }
    if (parsed.visibleKeys?.length) visibleKeys.value = parsed.visibleKeys
    // Prefer explicit page size from the list host over a stale saved value.
    if (parsed.perPage && props.perPage === 25) {
      perPageLocal.value = parsed.perPage
    }
  } catch {
    // ignore
  }
})

watch([visibleKeys, perPageLocal], () => {
  if (!props.storageKey || !import.meta.client) return
  localStorage.setItem(
    `admin-list:${props.storageKey}`,
    JSON.stringify({
      visibleKeys: visibleKeys.value,
      perPage: perPageLocal.value,
    })
  )
})

watch(selectedIds, (ids) => emit('update:selected', ids))

watch(
  () => props.selected,
  (ids) => {
    if (!ids) return
    if (
      ids.length === selectedIds.value.length &&
      ids.every((id, i) => id === selectedIds.value[i])
    ) {
      return
    }
    selectedIds.value = [...ids]
  }
)

watch(
  () => props.rows,
  (rows) => {
    page.value = 1
    if (!selectedIds.value.length) return
    const alive = new Set(rows.map((row) => rowKey(row)))
    const next = selectedIds.value.filter((id) => alive.has(id))
    if (next.length !== selectedIds.value.length) selectedIds.value = next
  }
)

watch(filteredRows, (rows) => {
  if (!selectedIds.value.length) return
  const alive = new Set(rows.map((row) => rowKey(row)))
  const next = selectedIds.value.filter((id) => alive.has(id))
  if (next.length !== selectedIds.value.length) selectedIds.value = next
})
</script>
