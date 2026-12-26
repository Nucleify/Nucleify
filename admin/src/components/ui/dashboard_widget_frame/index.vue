<template>
  <div
    class="admin-dashboard-widget"
    :class="{
      'is-editing': editing,
      'is-hidden': hidden,
      'is-dragging': dragging,
      [`is-span-${span}`]: true,
    }"
    :draggable="editing"
    @dragstart="onDragStart"
    @dragover.prevent
    @drop.prevent="emit('drop')"
    @dragend="emit('dragend')"
  >
    <header v-if="editing" class="admin-dashboard-widget-chrome">
      <button
        type="button"
        class="admin-dashboard-widget-handle"
        aria-label="Drag to reorder"
        @mousedown.stop
      >
        <span aria-hidden="true">⠿</span>
        <span class="admin-dashboard-widget-title">{{ title }}</span>
      </button>
      <div class="admin-dashboard-widget-controls">
        <button type="button" @click="emit('move', -1)" aria-label="Move up">
          ↑
        </button>
        <button type="button" @click="emit('move', 1)" aria-label="Move down">
          ↓
        </button>
        <button
          type="button"
          class="admin-dashboard-widget-span"
          @click="emit('toggle-span')"
        >
          {{ span === 'full' ? 'Full' : 'Half' }}
        </button>
        <button type="button" @click="emit('toggle-hidden')">
          {{ hidden ? 'Show' : 'Hide' }}
        </button>
      </div>
    </header>
    <div class="admin-dashboard-widget-body">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onDragStart as onDragStartUtil } from './utils'
import type { DashboardSpan } from '../../../utils/dashboard_layout'

defineProps<{
  title: string
  span: DashboardSpan
  editing: boolean
  hidden: boolean
  dragging?: boolean
}>()

const emit = defineEmits<{
  move: [dir: -1 | 1]
  'toggle-span': []
  'toggle-hidden': []
  dragstart: []
  drop: []
  dragend: []
}>()

const ctx: Record<string, any> = {
  emit,
  onDragStart,
}

function onDragStart(event: DragEvent) {
  return onDragStartUtil(ctx, event)
}
</script>

<style lang="scss">
@use './index';
</style>
