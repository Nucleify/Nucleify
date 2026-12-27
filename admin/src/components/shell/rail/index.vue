<template>
  <aside class="admin-rail" aria-label="Admin navigation">
    <div class="admin-rail-brand">
      <span class="admin-rail-brand-name">Nucleify</span>
      <span class="admin-rail-brand-meta">Admin</span>
    </div>
    <nav class="admin-rail-nav">
      <NuxtLink
        :to="dashboardTo"
        class="admin-rail-link"
        :class="{ 'is-active': isActive(dashboardTo, true) }"
        :aria-current="isActive(dashboardTo, true) ? 'page' : undefined"
      >
        <span class="admin-rail-link-icon" aria-hidden="true" v-html="iconSvg('Dashboard')" />
        <span class="admin-rail-link-label">Dashboard</span>
      </NuxtLink>

      <div
        v-for="group in groups"
        :key="group.label"
        class="admin-rail-group"
      >
        <button
          type="button"
          class="admin-rail-group-label"
          :aria-expanded="!groupCollapsed[group.label]"
          @click="toggleGroup(group.label)"
        >
          <span class="admin-rail-group-label-text">{{ group.label }}</span>
          <span
            class="admin-rail-group-chevron"
            :class="{ 'is-collapsed': groupCollapsed[group.label] }"
            aria-hidden="true"
          />
        </button>
        <template v-if="!groupCollapsed[group.label]">
          <NuxtLink
            v-for="item in group.items"
            :key="item.to"
            :to="item.to"
            class="admin-rail-link"
            :class="{ 'is-active': isActive(item.to, item.exact) }"
            :aria-current="isActive(item.to, item.exact) ? 'page' : undefined"
          >
            <span
              class="admin-rail-link-icon"
              aria-hidden="true"
              v-html="iconSvg(item.label)"
            />
            <span class="admin-rail-link-label">{{ item.label }}</span>
            <span
              v-if="item.badge"
              class="admin-rail-link-badge"
            >
              {{ item.badge }}
            </span>
          </NuxtLink>
        </template>
      </div>
    </nav>
    <div class="admin-rail-footer">
      <p class="admin-muted admin-rail-footer-email" style="margin: 0 0 0.75rem; font-size: 0.75rem">
        {{ email }}
      </p>
      <nui-button
        variant="outlined"
        label="Sign out"
        @click="emit('sign-out')"
      />
    </div>
  </aside>
</template>

<script setup lang="ts">
import type { RailEmit, RailProps } from './types'
import { useRail } from './utils'

export type {
  AdminRailGroup,
  AdminRailItem,
  RailGroup,
  RailItem,
} from './types'

const props = defineProps<RailProps>()

const emit = defineEmits<RailEmit>()

const { dashboardTo, groupCollapsed, iconSvg, toggleGroup, isActive } =
  useRail(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
