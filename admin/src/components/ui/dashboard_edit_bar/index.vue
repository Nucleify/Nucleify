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
import type { DashboardEditBarEmit, DashboardEditBarProps } from './types'
import { useDashboardEditBar } from './utils'

const props = defineProps<DashboardEditBarProps>()

const emit = defineEmits<DashboardEditBarEmit>()

const { addOpen, presets, titleFor, onAdd } = useDashboardEditBar(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
