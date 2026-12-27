import { allStats } from '../all_stats'
import { allWidgets } from '../all_widgets'
import type { DashboardLayout, DashboardPresetId } from '../types'
import { widget } from '../widget'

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
