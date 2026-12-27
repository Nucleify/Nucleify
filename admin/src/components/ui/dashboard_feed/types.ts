export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type DashboardFeedRow = {
  id: string
  title: string
  to: string
  subtitle?: string
  badge?: string
  badgeStatus?: string
  time?: string
}
