import type {
  DashboardPresetId,
  DashboardWidget,
  DashboardWidgetId,
} from '../../../utils/dashboard_layout'

export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export interface DashboardEditBarProps {
  hidden: DashboardWidget[]
  activePreset: DashboardPresetId | null
}

export type DashboardEditBarEmit = {
  (event: 'reset'): void
  (event: 'done'): void
  (event: 'preset', id: DashboardPresetId): void
  (event: 'add', id: DashboardWidgetId): void
}
