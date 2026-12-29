import type { DashboardStatId, DashboardWidgetId } from '../types'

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
export const CORE_WIDGET_IDS = new Set<DashboardWidgetId>([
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
