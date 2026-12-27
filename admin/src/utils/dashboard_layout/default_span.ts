import type { DashboardSpan, DashboardWidgetId } from './types'

export function defaultSpan(id: DashboardWidgetId): DashboardSpan {
  return id === 'stats' ||
    id === 'attention' ||
    id === 'calendar' ||
    id === 'health' ||
    id === 'gaps'
    ? 'full'
    : 'half'
}
