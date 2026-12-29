import {
  DASHBOARD_LAYOUT_KEY,
  DASHBOARD_PRESETS,
  cloneLayout,
  defaultDashboardLayout,
  normalizeDashboardLayout,
  type DashboardLayout,
  type DashboardPresetId,
  type DashboardSpan,
  type DashboardStatId,
  type DashboardWidgetId,
} from '../utils/dashboard_layout'

import { apiRequest, resolveApiHandleData } from '@shared_modules'

export function useDashboardLayout() {
  const layout = ref<DashboardLayout>(defaultDashboardLayout())
  const editing = ref(false)
  const dragId = ref<DashboardWidgetId | null>(null)
  let syncTimer: ReturnType<typeof setTimeout> | null = null
  let syncing = false

  function persistLocal() {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(DASHBOARD_LAYOUT_KEY, JSON.stringify(layout.value))
  }

  function scheduleServerSync() {
    if (syncTimer) clearTimeout(syncTimer)
    syncTimer = setTimeout(() => {
      void syncToServer()
    }, 450)
  }

  async function syncToServer() {
    if (syncing) return
    syncing = true
    try {
      resolveApiHandleData(await apiRequest('/api/admin/me', 'PATCH', {
        preferences: { dashboard_layout: layout.value },
      }))
    } catch {
      /* local copy still saved */
    } finally {
      syncing = false
    }
  }

  function persist() {
    persistLocal()
    scheduleServerSync()
  }

  function applyParsed(raw: unknown) {
    const parsed = normalizeDashboardLayout(raw)
    if (parsed) layout.value = parsed
  }

  function load() {
    if (typeof localStorage === 'undefined') return
    try {
      const raw = localStorage.getItem(DASHBOARD_LAYOUT_KEY)
      if (!raw) return
      applyParsed(JSON.parse(raw))
    } catch {
      /* keep default */
    }
  }

  function loadFromPreferences(preferences: unknown) {
    if (!preferences || typeof preferences !== 'object') return
    const layoutRaw = (preferences as { dashboard_layout?: unknown })
      .dashboard_layout
    if (!layoutRaw) return
    applyParsed(layoutRaw)
    persistLocal()
  }

  function resetDefaults() {
    layout.value = defaultDashboardLayout()
    persist()
  }

  function applyPreset(id: DashboardPresetId) {
    layout.value = cloneLayout(DASHBOARD_PRESETS[id])
    persist()
  }

  function visibleWidgets() {
    return layout.value.widgets.filter((w) => !w.hidden || editing.value)
  }

  function hiddenWidgets() {
    return layout.value.widgets.filter((w) => w.hidden)
  }

  function visibleStats() {
    return layout.value.stats.filter((s) => !s.hidden || editing.value)
  }

  function moveWidget(id: DashboardWidgetId, dir: -1 | 1) {
    const list = layout.value.widgets
    const i = list.findIndex((w) => w.id === id)
    if (i < 0) return
    const j = i + dir
    if (j < 0 || j >= list.length) return
    const next = list.slice()
    const [row] = next.splice(i, 1)
    next.splice(j, 0, row!)
    layout.value = { ...layout.value, widgets: next }
    persist()
  }

  function setSpan(id: DashboardWidgetId, span: DashboardSpan) {
    layout.value = {
      ...layout.value,
      widgets: layout.value.widgets.map((w) =>
        w.id === id ? { ...w, span } : w
      ),
    }
    persist()
  }

  function toggleWidgetHidden(id: DashboardWidgetId) {
    layout.value = {
      ...layout.value,
      widgets: layout.value.widgets.map((w) =>
        w.id === id ? { ...w, hidden: !w.hidden } : w
      ),
    }
    persist()
  }

  function showWidget(id: DashboardWidgetId) {
    layout.value = {
      ...layout.value,
      widgets: layout.value.widgets.map((w) =>
        w.id === id ? { ...w, hidden: false } : w
      ),
    }
    persist()
  }

  function moveStat(id: DashboardStatId, dir: -1 | 1) {
    const list = layout.value.stats
    const i = list.findIndex((s) => s.id === id)
    if (i < 0) return
    const j = i + dir
    if (j < 0 || j >= list.length) return
    const next = list.slice()
    const [row] = next.splice(i, 1)
    next.splice(j, 0, row!)
    layout.value = { ...layout.value, stats: next }
    persist()
  }

  function toggleStatHidden(id: DashboardStatId) {
    layout.value = {
      ...layout.value,
      stats: layout.value.stats.map((s) =>
        s.id === id ? { ...s, hidden: !s.hidden } : s
      ),
    }
    persist()
  }

  function onDragStart(id: DashboardWidgetId) {
    dragId.value = id
  }

  function onDrop(targetId: DashboardWidgetId) {
    const from = dragId.value
    dragId.value = null
    if (!from || from === targetId) return
    const list = layout.value.widgets.slice()
    const fromIndex = list.findIndex((w) => w.id === from)
    const toIndex = list.findIndex((w) => w.id === targetId)
    if (fromIndex < 0 || toIndex < 0) return
    const [row] = list.splice(fromIndex, 1)
    list.splice(toIndex, 0, row!)
    layout.value = { ...layout.value, widgets: list }
    persist()
  }

  function onDragEnd() {
    dragId.value = null
  }

  return {
    layout,
    editing,
    dragId,
    load,
    loadFromPreferences,
    persist,
    resetDefaults,
    applyPreset,
    visibleWidgets,
    hiddenWidgets,
    visibleStats,
    moveWidget,
    setSpan,
    toggleWidgetHidden,
    showWidget,
    moveStat,
    toggleStatHidden,
    onDragStart,
    onDrop,
    onDragEnd,
  }
}
