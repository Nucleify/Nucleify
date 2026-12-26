<template>
  <div class="admin-dashboard-edit-bar" role="toolbar" aria-label="Dashboard layout">
    <div class="admin-dashboard-edit-bar-group">
      <nui-button
        type="button"
        variant="outlined"
        size="small"
        label="Reset defaults"
        class="admin-dashboard-edit-bar-danger"
        @click="emit('reset')"
      />
      <div class="admin-dashboard-edit-bar-add" v-if="hidden.length">
        <nui-button
          type="button"
          variant="outlined"
          size="small"
          label="+ Add widget"
          @click="addOpen = !addOpen"
        />
        <div v-if="addOpen" class="admin-dashboard-edit-bar-menu" role="menu">
          <button
            v-for="w in hidden"
            :key="w.id"
            type="button"
            role="menuitem"
            class="admin-dashboard-edit-bar-menu-item"
            @click="onAdd(w.id)"
          >
            {{ titleFor(w.id) }}
          </button>
        </div>
      </div>
    </div>

    <div class="admin-dashboard-edit-bar-presets" role="group" aria-label="Presets">
      <button
        v-for="p in presets"
        :key="p.id"
        type="button"
        class="admin-dashboard-edit-bar-preset"
        :class="{ 'is-active': activePreset === p.id }"
        @click="emit('preset', p.id)"
      >
        {{ p.label }}
      </button>
    </div>

    <nui-button
      type="button"
      size="small"
      label="Done"
      @click="emit('done')"
    />
  </div>
</template>

<script setup lang="ts">
import { titleFor as titleForUtil, onAdd as onAddUtil } from './utils'
import { DASHBOARD_WIDGET_META, type DashboardPresetId, type DashboardWidget, type DashboardWidgetId } from '../../../utils/dashboard_layout'

const props = defineProps<{
  hidden: DashboardWidget[]
  activePreset: DashboardPresetId | null
}>()

const emit = defineEmits<{
  reset: []
  done: []
  preset: [id: DashboardPresetId]
  add: [id: DashboardWidgetId]
}>()

const addOpen = ref(false)

const presets = [
  { id: 'default' as const, label: 'Default' },
  { id: 'compact' as const, label: 'Compact' },
  { id: 'analytics' as const, label: 'Analytics heavy' },
]

const ctx: Record<string, any> = {
  props,
  emit,
  addOpen,
  presets,
  titleFor,
  onAdd,
}

function titleFor(id: DashboardWidgetId) {
  return titleForUtil(ctx, id)
}

function onAdd(id: DashboardWidgetId) {
  return onAddUtil(ctx, id)
}

watch(
  () => props.hidden.length,
  (n) => {
    if (!n) addOpen.value = false
  }
)
</script>

<style lang="scss">
@use './index';
</style>
