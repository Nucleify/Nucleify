export type DashboardWidgetId =
  | 'stats'
  | 'attention'
  | 'activity'
  | 'status'
  | 'drafts'
  | 'scheduled'
  | 'inbox'
  | 'comments'
  | 'calendar'
  | 'myWork'
  | 'health'
  | 'access'
  | 'gaps'
  | 'recent'
  | 'trash'
  | 'media'
  | 'shortcuts'

export type DashboardSpan = 'full' | 'half'

export type DashboardWidget = {
  id: DashboardWidgetId
  span: DashboardSpan
  hidden: boolean
}

export type DashboardStatId =
  | 'published'
  | 'drafts'
  | 'scheduled'
  | 'inbox'
  | 'comments'
  | 'media'
  | 'activity'
  | 'trash'

export type DashboardStatTile = {
  id: DashboardStatId
  hidden: boolean
}

export type DashboardLayout = {
  widgets: DashboardWidget[]
  stats: DashboardStatTile[]
}

export type DashboardPresetId = 'default' | 'compact' | 'analytics'

export const DASHBOARD_LAYOUT_KEY = 'admin-dashboard-layout-v3'

export const DASHBOARD_WIDGET_META: Record<
  DashboardWidgetId,
  { title: string }
> = {
  stats: { title: 'KPI tiles' },
  attention: { title: 'Attention' },
  activity: { title: 'Activity · 14 days' },
  status: { title: 'Documents by status' },
  drafts: { title: 'Drafts' },
  scheduled: { title: 'Scheduled' },
  inbox: { title: 'Contact inbox' },
  comments: { title: 'Pending comments' },
  calendar: { title: 'Publishing calendar' },
  myWork: { title: 'My work' },
  health: { title: 'System health' },
  access: { title: 'Roles & access' },
  gaps: { title: 'Content gaps' },
  recent: { title: 'Recent activity' },
  trash: { title: 'Trash' },
  media: { title: 'Recent media' },
  shortcuts: { title: 'Shortcuts' },
}

/** Widgets shown on the default board (others start hidden → Add widget). */
const CORE_WIDGET_IDS = new Set<DashboardWidgetId>([
  'stats',
  'attention',
  'activity',
  'status',
  'calendar',
  'myWork',
  'drafts',
  'scheduled',
  'inbox',
  'comments',
  'health',
  'gaps',
])

export const DASHBOARD_STAT_ORDER: DashboardStatId[] = [
  'published',
  'drafts',
  'scheduled',
  'inbox',
  'comments',
  'media',
  'activity',
  'trash',
]

function widget(
  id: DashboardWidgetId,
  span: DashboardSpan,
  hidden = false
): DashboardWidget {
  return { id, span, hidden }
}

function defaultSpan(id: DashboardWidgetId): DashboardSpan {
  return id === 'stats' ||
    id === 'attention' ||
    id === 'calendar' ||
    id === 'health' ||
    id === 'gaps'
    ? 'full'
    : 'half'
}

function allWidgets(visible: DashboardWidget[]): DashboardWidget[] {
  const seen = new Set(visible.map((w) => w.id))
  const extra = (Object.keys(DASHBOARD_WIDGET_META) as DashboardWidgetId[])
    .filter((id) => !seen.has(id))
    .map((id) => widget(id, defaultSpan(id), true))
  return [...visible, ...extra]
}

function allStats(): DashboardStatTile[] {
  return DASHBOARD_STAT_ORDER.map((id) => ({ id, hidden: false }))
}

export const DASHBOARD_PRESETS: Record<DashboardPresetId, DashboardLayout> = {
  default: {
    widgets: allWidgets([
      widget('stats', 'full'),
      widget('attention', 'full'),
      widget('activity', 'half'),
      widget('status', 'half'),
      widget('calendar', 'full'),
      widget('myWork', 'half'),
      widget('drafts', 'half'),
      widget('scheduled', 'half'),
      widget('inbox', 'half'),
      widget('comments', 'half'),
      widget('health', 'full'),
      widget('gaps', 'full'),
    ]),
    stats: allStats(),
  },
  compact: {
    widgets: allWidgets([
      widget('stats', 'full'),
      widget('attention', 'full'),
      widget('myWork', 'half'),
      widget('inbox', 'half'),
      widget('comments', 'half'),
      widget('calendar', 'full'),
      widget('drafts', 'half'),
      widget('scheduled', 'half'),
      widget('activity', 'half', true),
      widget('status', 'half', true),
      widget('health', 'full', true),
      widget('gaps', 'full', true),
    ]),
    stats: allStats().map((s) =>
      s.id === 'activity' || s.id === 'trash' || s.id === 'media'
        ? { ...s, hidden: true }
        : s
    ),
  },
  analytics: {
    widgets: allWidgets([
      widget('stats', 'full'),
      widget('activity', 'full'),
      widget('status', 'full'),
      widget('calendar', 'full'),
      widget('recent', 'half'),
      widget('gaps', 'full'),
      widget('health', 'half'),
      widget('access', 'half'),
      widget('drafts', 'half'),
      widget('scheduled', 'half'),
    ]),
    stats: allStats(),
  },
}

export function cloneLayout(layout: DashboardLayout): DashboardLayout {
  return {
    widgets: layout.widgets.map((w) => ({ ...w })),
    stats: layout.stats.map((s) => ({ ...s })),
  }
}

export function defaultDashboardLayout(): DashboardLayout {
  return cloneLayout(DASHBOARD_PRESETS.default)
}

export function normalizeDashboardLayout(
  raw: unknown
): DashboardLayout | null {
  if (!raw || typeof raw !== 'object') return null
  const input = raw as Partial<DashboardLayout>
  if (!Array.isArray(input.widgets) || !Array.isArray(input.stats)) return null

  const seen = new Set<DashboardWidgetId>()
  const widgets: DashboardWidget[] = []
  for (const row of input.widgets) {
    if (!row || typeof row !== 'object') continue
    const id = row.id as DashboardWidgetId
    if (!(id in DASHBOARD_WIDGET_META) || seen.has(id)) continue
    seen.add(id)
    widgets.push({
      id,
      span: row.span === 'full' ? 'full' : 'half',
      hidden: Boolean(row.hidden),
    })
  }
  for (const id of Object.keys(DASHBOARD_WIDGET_META) as DashboardWidgetId[]) {
    if (seen.has(id)) continue
    widgets.push(widget(id, defaultSpan(id), !CORE_WIDGET_IDS.has(id)))
  }

  const seenStats = new Set<DashboardStatId>()
  const stats: DashboardStatTile[] = []
  for (const row of input.stats) {
    if (!row || typeof row !== 'object') continue
    const id = row.id as DashboardStatId
    if (!DASHBOARD_STAT_ORDER.includes(id) || seenStats.has(id)) continue
    seenStats.add(id)
    stats.push({ id, hidden: Boolean(row.hidden) })
  }
  for (const id of DASHBOARD_STAT_ORDER) {
    if (!seenStats.has(id)) stats.push({ id, hidden: false })
  }

  return { widgets, stats }
}
