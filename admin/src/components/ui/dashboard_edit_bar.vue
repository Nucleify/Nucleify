<template>
  <div class="admin-dashboard-edit-bar" role="toolbar" aria-label="Dashboard layout">
    <div class="admin-dashboard-edit-bar__group">
      <nui-button
        type="button"
        variant="outlined"
        size="small"
        label="Reset defaults"
        class="admin-dashboard-edit-bar__danger"
        @click="emit('reset')"
      />
      <div class="admin-dashboard-edit-bar__add" v-if="hidden.length">
        <nui-button
          type="button"
          variant="outlined"
          size="small"
          label="+ Add widget"
          @click="addOpen = !addOpen"
        />
        <div v-if="addOpen" class="admin-dashboard-edit-bar__menu" role="menu">
          <button
            v-for="w in hidden"
            :key="w.id"
            type="button"
            role="menuitem"
            class="admin-dashboard-edit-bar__menu-item"
            @click="onAdd(w.id)"
          >
            {{ titleFor(w.id) }}
          </button>
        </div>
      </div>
    </div>

    <div class="admin-dashboard-edit-bar__presets" role="group" aria-label="Presets">
      <button
        v-for="p in presets"
        :key="p.id"
        type="button"
        class="admin-dashboard-edit-bar__preset"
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
import { DASHBOARD_WIDGET_META, type DashboardPresetId, type DashboardWidget, type DashboardWidgetId } from '../../utils/dashboard_layout'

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

function titleFor(id: DashboardWidgetId) {
  return DASHBOARD_WIDGET_META[id].title
}

function onAdd(id: DashboardWidgetId) {
  emit('add', id)
  addOpen.value = false
}

watch(
  () => props.hidden.length,
  (n) => {
    if (!n) addOpen.value = false
  }
)
</script>

<style lang="scss">
.admin-dashboard-edit-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
  margin-bottom: 1rem;
  padding: 0.65rem 0.85rem;
  background: var(--admin-surface);
  border: 1px solid var(--admin-border);
}

.admin-dashboard-edit-bar__group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.admin-dashboard-edit-bar__add {
  position: relative;
}

.admin-dashboard-edit-bar__menu {
  position: absolute;
  top: calc(100% + 0.35rem);
  left: 0;
  z-index: 20;
  min-width: 12rem;
  padding: 0.35rem;
  background: var(--admin-surface-2);
  border: 1px solid var(--admin-border);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
}

.admin-dashboard-edit-bar__menu-item {
  display: block;
  width: 100%;
  padding: 0.45rem 0.65rem;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.admin-dashboard-edit-bar__menu-item:hover {
  background: color-mix(in srgb, var(--admin-text) 8%, transparent);
}

.admin-dashboard-edit-bar__presets {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-left: auto;
}

.admin-dashboard-edit-bar__preset {
  padding: 0.35rem 0.7rem;
  border: 1px solid var(--admin-border);
  background: transparent;
  color: var(--admin-muted);
  font: inherit;
  font-size: 0.8rem;
  cursor: pointer;
}

.admin-dashboard-edit-bar__preset.is-active,
.admin-dashboard-edit-bar__preset:hover {
  color: var(--admin-text);
  border-color: color-mix(in srgb, var(--admin-text) 35%, var(--admin-border));
  background: color-mix(in srgb, var(--admin-text) 6%, transparent);
}

.admin-dashboard-edit-bar__danger {
  --nui-button-color: #f87171;
}
</style>
