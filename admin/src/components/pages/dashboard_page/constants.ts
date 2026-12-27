import type { Dash } from './types'

const GRID = 'rgba(255, 255, 255, 0.06)'
const TICK = '#8a8a8a'

export const DASHBOARD_EMPTY_STATS: Dash['stats'] = {
  drafts: 0,
  published: 0,
  scheduled: 0,
  trash: 0,
  contactNew: 0,
  commentsPending: 0,
  media: 0,
  activity7d: 0,
}

export const DASHBOARD_ACCENT = '#f0f0f0'
export const DASHBOARD_ACCENT_FILL = 'rgba(240, 240, 240, 0.14)'

export const STATUS_COLORS = [
  'rgba(134, 239, 172, 0.75)',
  'rgba(147, 197, 253, 0.75)',
  'rgba(253, 230, 138, 0.75)',
  'rgba(252, 165, 165, 0.75)',
]
export const STATUS_BORDERS = ['#86efac', '#93c5fd', '#fde68a', '#fca5a5']

export const STAT_TONES: Record<string, string> = {
  published: 'ok',
  drafts: 'warn',
  scheduled: 'info',
  inbox: 'info',
  comments: 'warn',
  media: 'neutral',
  activity: 'neutral',
  trash: 'danger',
}

export const DASHBOARD_LINE_CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#141414',
      borderColor: '#2a2a2a',
      borderWidth: 1,
      titleColor: '#f0f0f0',
      bodyColor: '#8a8a8a',
    },
  },
  scales: {
    x: {
      grid: { color: GRID },
      ticks: { color: TICK, maxRotation: 0, autoSkipPadding: 12 },
    },
    y: {
      beginAtZero: true,
      ticks: { color: TICK, precision: 0 },
      grid: { color: GRID },
    },
  },
}

export const DASHBOARD_DOUGHNUT_CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '62%',
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#141414',
      borderColor: '#2a2a2a',
      borderWidth: 1,
      titleColor: '#f0f0f0',
      bodyColor: '#8a8a8a',
    },
  },
}
