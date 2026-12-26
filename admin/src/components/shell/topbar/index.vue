<template>
  <header class="admin-topbar">
    <div class="admin-topbar-left">
      <button
        type="button"
        class="admin-control-btn admin-topbar-menu"
        aria-label="Menu"
        title="Menu"
        @click="emit('toggle-rail')"
      >
        <span class="admin-topbar-menu-icon" aria-hidden="true">
          <svg
            viewBox="0 0 16 16"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          >
            <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
          </svg>
        </span>
      </button>
      <div class="admin-topbar-identity">
        <nav v-if="crumbs.length" class="admin-breadcrumbs" aria-label="Breadcrumb">
          <template v-for="(crumb, i) in crumbs" :key="crumb.to || crumb.label">
            <NuxtLink v-if="crumb.to" :to="crumb.to">{{ crumb.label }}</NuxtLink>
            <span v-else>{{ crumb.label }}</span>
            <span v-if="i < crumbs.length - 1" class="admin-muted"> / </span>
          </template>
        </nav>
        <h1 class="admin-topbar-title">{{ title }}</h1>
      </div>
    </div>
    <div class="admin-actions admin-topbar-actions">
      <button
        type="button"
        class="admin-topbar-search-hint"
        aria-label="Search"
        @click="emit('open-search')"
      >
        <span class="admin-topbar-search-icon" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6">
            <circle cx="7" cy="7" r="4.25" />
            <path d="M10.5 10.5 13.5 13.5" stroke-linecap="round" />
          </svg>
        </span>
        <kbd class="admin-topbar-kbd">⌘K</kbd>
        <span class="admin-topbar-search-label">Search</span>
      </button>
      <AdminOverflowMenu
        :actions="userActions"
        label="Account menu"
        text="Account"
        icon="more"
      />
      <slot />
    </div>
  </header>
</template>

<script setup lang="ts">
import type { AdminAction } from '../../../types/actions'

const props = withDefaults(
  defineProps<{
    title: string
    crumbs?: { label: string; to?: string }[]
    accountTo?: string
    email?: string
  }>(),
  {
    crumbs: () => [],
    accountTo: '',
    email: '',
  }
)

const emit = defineEmits<{
  'toggle-rail': []
  'open-search': []
  'sign-out': []
}>()

const userActions = computed((): AdminAction[] => {
  const actions: AdminAction[] = []
  if (props.accountTo) {
    actions.push({
      id: 'account',
      label: 'Account settings',
      onClick: () => navigateTo(props.accountTo),
    })
  }
  actions.push({
    id: 'sign-out',
    label: 'Sign out',
    danger: true,
    onClick: () => emit('sign-out'),
  })
  return actions
})
</script>

<style lang="scss">
@use './index';
</style>
