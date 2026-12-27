<template>
  <div class="admin-widget-picker">
    <FieldText
      :model-value="query"
      label="Search widgets"
      placeholder="Name or type"
      @update:model-value="query = $event"
    />
    <p v-if="recent.length" class="admin-form-label" style="margin-top: 0.75rem">
      Recently used
    </p>
    <div v-if="recent.length" class="admin-widget-picker-grid">
      <button
        v-for="widget in recent"
        :key="`r-${widget.type}`"
        type="button"
        class="admin-widget-picker-item"
        @click="pick(widget.type)"
      >
        <strong>{{ widget.label }}</strong>
        <span class="admin-muted">{{ widget.type }}</span>
      </button>
    </div>
    <template v-for="group in groups" :key="group.label">
      <p class="admin-form-label" style="margin-top: 0.75rem">{{ group.label }}</p>
      <div class="admin-widget-picker-grid">
        <button
          v-for="widget in group.items"
          :key="widget.type"
          type="button"
          class="admin-widget-picker-item"
          @click="pick(widget.type)"
        >
          <strong>{{ widget.label }}</strong>
          <span class="admin-muted">{{ widget.type }}</span>
        </button>
      </div>
    </template>
    <p v-if="!filtered.length" class="admin-muted">No widgets match.</p>
  </div>
</template>

<script setup lang="ts">
import type { WidgetPickerEmit, WidgetPickerProps } from './types'
import { useWidgetPicker } from './utils'

const props = defineProps<WidgetPickerProps>()

const emit = defineEmits<WidgetPickerEmit>()

const { query, filtered, recent, groups, pick } = useWidgetPicker(
  props,
  emit
)
</script>

<style lang="scss" src="./_index.scss" />
