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
import type { DashboardSpan } from '../../utils/dashboard_layout'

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

function onDragStart(event: DragEvent) {
  event.dataTransfer?.setData('text/plain', 'widget')
  emit('dragstart')
}
</script>

<style lang="scss">
.admin-dashboard-widget {
  min-width: 0;

  &.is-span-full {
    grid-column: 1 / -1;
  }

  &.is-span-half {
    grid-column: span 1;
  }

  &.is-editing {
    outline: 1px dashed color-mix(in srgb, var(--admin-text) 22%, transparent);
    outline-offset: 2px;
  }

  &.is-hidden {
    opacity: 0.45;
  }

  &.is-dragging {
    opacity: 0.55;
  }

  &-chrome {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
    padding: 0.35rem 0.45rem;
    background: color-mix(in srgb, var(--admin-surface-2) 80%, transparent);
    border: 1px solid var(--admin-border);
  }

  &-handle {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--admin-muted);
    font: inherit;
    cursor: grab;
  }

  &-title {
    font-family: var(--admin-mono);
    font-size: 0.65rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--admin-muted);
  }

  &-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;

    button {
      padding: 0.25rem 0.5rem;
      border: 1px solid var(--admin-border);
      background: transparent;
      color: var(--admin-muted);
      font: inherit;
      font-size: 0.75rem;
      cursor: pointer;
    }

    button:hover {
      color: var(--admin-text);
      border-color: color-mix(in srgb, var(--admin-text) 30%, var(--admin-border));
    }
  }

  &-span {
    min-width: 3.25rem;
  }

  &-body {
    min-width: 0;
  }

  @media (max-width: 900px) {
    &.is-span-half,
    &.is-span-full {
      grid-column: 1 / -1;
    }
  }
}
</style>
