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
import { onInput as onInputUtil, schedule as scheduleUtil, withMeta as withMetaUtil, runSearch as runSearchUtil, go as goUtil, onKeydown as onKeydownUtil, onDocClick as onDocClickUtil } from './utils'
import { adminApiGet, nuiValueFromEvent } from '@admin'

import {
  mapApiSearchRow,
  matchNavDestinations,
  mergeSearchHits,
  visibleApiMatch,
  type AdminSearchApiRow,
  type AdminSearchHit,
} from '../../../utils/admin_search'

export type SearchHit = AdminSearchHit & { meta: string }

const props = defineProps<{ lang: string }>()

const rootEl = ref<HTMLElement | null>(null)

const query = ref('')

const results = ref<SearchHit[]>([])

const searching = ref(false)

const open = ref(false)

const active = ref(0)

let timer: ReturnType<typeof setTimeout> | null = null

let req = 0

const ctx: Record<string, any> = {
  props,
  rootEl,
  query,
  results,
  searching,
  open,
  active,
  get timer() { return timer },
  set timer(value) { timer = value },
  get req() { return req },
  set req(value) { req = value },
  onInput,
  schedule,
  withMeta,
  runSearch,
  go,
  onKeydown,
  onDocClick,
}

function onInput(event: Event) {
  return onInputUtil(ctx, event)
}

function schedule() {
  return scheduleUtil(ctx)
}

function withMeta(hit: AdminSearchHit) {
  return withMetaUtil(ctx, hit)
}

async function runSearch() {
  return runSearchUtil(ctx)
}

function go(to: string) {
  return goUtil(ctx, to)
}

function onKeydown(event: KeyboardEvent) {
  return onKeydownUtil(ctx, event)
}

function onDocClick(event: MouseEvent) {
  return onDocClickUtil(ctx, event)
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  if (timer) clearTimeout(timer)
})
</script>

<style lang="scss">
@use './index';
</style>
