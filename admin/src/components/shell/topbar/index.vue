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
import { TOPBAR_DEFAULTS } from './constants'
import type { TopbarEmit, TopbarProps } from './types'
import { useTopbar } from './use_topbar'

const props = withDefaults(defineProps<TopbarProps>(), TOPBAR_DEFAULTS)

const emit = defineEmits<TopbarEmit>()

const { userActions } = useTopbar(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
