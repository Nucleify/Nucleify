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
import { iconSvg as iconSvgUtil, toggleGroup as toggleGroupUtil, isActive as isActiveUtil } from './utils'
import { adminNavIconSvg } from '../../../utils/admin_nav_icons'

export type RailItem = {
  label: string
  to: string
  badge?: string | number
  /** Highlight only on this exact path, not on nested routes. */
  exact?: boolean
}

export type RailGroup = { label: string; items: RailItem[] }

export type AdminRailItem = RailItem

export type AdminRailGroup = RailGroup

const props = defineProps<{
  lang: string
  email: string
  groups: RailGroup[]
}>()

const emit = defineEmits<{
  'sign-out': []
}>()

const route = useRoute()

const dashboardTo = computed(() => `/${props.lang}`)

const groupCollapsed = ref<Record<string, boolean>>({})

const ctx: Record<string, any> = {
  props,
  emit,
  route,
  dashboardTo,
  groupCollapsed,
  iconSvg,
  toggleGroup,
  isActive,
}

function iconSvg(label: string) {
  return iconSvgUtil(ctx, label)
}

function toggleGroup(label: string) {
  return toggleGroupUtil(ctx, label)
}

function isActive(to: string, exact = false) {
  return isActiveUtil(ctx, to, exact)
}

onMounted(() => {
  if (!import.meta.client) return
  try {
    groupCollapsed.value = JSON.parse(
      localStorage.getItem('admin-rail-groups') || '{}'
    ) as Record<string, boolean>
  } catch {
    groupCollapsed.value = {}
  }
})
</script>

<style lang="scss">
@use './index';
</style>
