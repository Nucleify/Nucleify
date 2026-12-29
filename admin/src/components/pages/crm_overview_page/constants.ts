const GRID = 'rgba(255, 255, 255, 0.06)'
const TICK = '#8a8a8a'

export const CRM_OVERVIEW_BAR_CHART_OPTIONS = {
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
