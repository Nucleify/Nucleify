import { computed, onMounted, ref, watch } from 'vue'
import type { AdminAction } from '../../../../types/actions'
import { SKELETON_CELL } from '../constants'
import type {
  CollectionListEmit,
  CollectionListResolvedProps,
  Ctx,
} from '../types'
import { badgeClass as badgeClassUtil } from './badge_class'
import { cell as cellUtil } from './cell'
import { checkboxChecked as checkboxCheckedUtil } from './checkbox_checked'
import { clearSelection as clearSelectionUtil } from './clear_selection'
import { emitSort as emitSortUtil } from './emit_sort'
import { onSearch as onSearchUtil } from './on_search'
import { onToggleAll as onToggleAllUtil } from './on_toggle_all'
import { onToggleOne as onToggleOneUtil } from './on_toggle_one'
import { rowKey as rowKeyUtil } from './row_key'
import { rowLink as rowLinkUtil } from './row_link'
import { setStatus as setStatusUtil } from './set_status'
import { skeletonCellWidth as skeletonCellWidthUtil } from './skeleton_cell_width'
import { toggleColumn as toggleColumnUtil } from './toggle_column'

export function useCollectionList(
  props: CollectionListResolvedProps,
  emit: CollectionListEmit
) {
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
        Object.values(row).some((v) =>
          String(v ?? '')
            .toLowerCase()
            .includes(q)
        )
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

  const ctx: Ctx = {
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

  return {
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
  }
}
