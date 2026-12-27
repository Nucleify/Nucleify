<template>
  <nui-chart
    ref="host"
    :type="type"
    :height="String(height)"
    :width="width ? String(width) : undefined"
    class="admin-chart"
  />
</template>

<script setup lang="ts">
import { CHART_DEFAULTS } from './constants'
import { useChart } from './utils'
/**
 * Thin Vue host for Lit `nui-chart` — sets Chart.js `data` / `options` as
 * DOM properties (attributes cannot carry objects).
 */
const props = withDefaults(
  defineProps<{
    type?: 'bar' | 'line' | 'pie' | 'doughnut' | 'radar' | 'polarArea'
    data?: Record<string, unknown> | null
    options?: Record<string, unknown>
    height?: string | number
    width?: string | number
  }>(),
  CHART_DEFAULTS
)

const { host } = useChart(props)
</script>

<style lang="scss" src="./_index.scss" />
