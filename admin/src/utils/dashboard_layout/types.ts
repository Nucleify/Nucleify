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
