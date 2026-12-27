<template>
  <div class="admin-dashboard-search" ref="rootEl">
    <label class="admin-dashboard-search-label admin-muted" for="admin-dash-q">
      Quick search
    </label>
    <div class="admin-dashboard-search-row">
      <nui-input-text
        id="admin-dash-q"
        fluid
        size="small"
        :value.prop="query"
        placeholder="Search pages, posts, categories, media…"
        @input="onInput"
        @keydown="onKeydown"
      />
      <span v-if="searching" class="admin-muted admin-dashboard-search-hint">
        Searching…
      </span>
    </div>

    <div
      v-if="open && (results.length || query.trim().length >= 2)"
      class="admin-dashboard-search-menu"
      role="listbox"
    >
      <p
        v-if="!results.length && !searching"
        class="admin-muted admin-dashboard-search-empty"
      >
        No matches.
      </p>
      <button
        v-for="(row, i) in results"
        :key="`${row.kind}-${row.id}`"
        type="button"
        class="admin-dashboard-search-item"
        :class="{
          'is-active': i === active,
          [`is-${row.kind}`]: true,
        }"
        role="option"
        @mousedown.prevent="go(row.to)"
        @mouseenter="active = i"
      >
        <span
          class="admin-dashboard-search-icon"
          aria-hidden="true"
          v-html="row.icon"
        />
        <span class="admin-dashboard-search-body">
          <span class="admin-dashboard-search-title">{{ row.title }}</span>
          <span class="admin-muted admin-dashboard-search-meta">
            {{ row.meta }}
          </span>
        </span>
        <span
          class="admin-dashboard-search-badge"
          :class="`admin-dashboard-search-badge--${row.kind}`"
        >
          {{ row.badge }}
        </span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { DashboardSearchProps } from './types'
import { useDashboardSearch } from './utils'

export type { SearchHit } from './types'

const props = defineProps<DashboardSearchProps>()

const {
  rootEl,
  query,
  results,
  searching,
  open,
  active,
  onInput,
  go,
  onKeydown,
} = useDashboardSearch(props)
</script>

<style lang="scss" src="./_index.scss" />
