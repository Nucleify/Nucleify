<template>
  <div class="admin-dashboard-search" ref="rootEl">
    <label class="admin-dashboard-search__label admin-muted" for="admin-dash-q">
      Quick search
    </label>
    <div class="admin-dashboard-search__row">
      <nui-input-text
        id="admin-dash-q"
        fluid
        size="small"
        :value.prop="query"
        placeholder="Search pages, posts, categories, media…"
        @input="onInput"
        @keydown="onKeydown"
      />
      <span v-if="searching" class="admin-muted admin-dashboard-search__hint">
        Searching…
      </span>
    </div>

    <div
      v-if="open && (results.length || query.trim().length >= 2)"
      class="admin-dashboard-search__menu"
      role="listbox"
    >
      <p
        v-if="!results.length && !searching"
        class="admin-muted admin-dashboard-search__empty"
      >
        No matches.
      </p>
      <button
        v-for="(row, i) in results"
        :key="`${row.kind}-${row.id}`"
        type="button"
        class="admin-dashboard-search__item"
        :class="{
          'is-active': i === active,
          [`is-${row.kind}`]: true,
        }"
        role="option"
        @mousedown.prevent="go(row.to)"
        @mouseenter="active = i"
      >
        <span
          class="admin-dashboard-search__icon"
          aria-hidden="true"
          v-html="row.icon"
        />
        <span class="admin-dashboard-search__body">
          <span class="admin-dashboard-search__title">{{ row.title }}</span>
          <span class="admin-muted admin-dashboard-search__meta">
            {{ row.meta }}
          </span>
        </span>
        <span
          class="admin-dashboard-search__badge"
          :class="`admin-dashboard-search__badge--${row.kind}`"
        >
          {{ row.badge }}
        </span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { adminApiGet, nuiValueFromEvent } from '@admin'
import {
  mapApiSearchRow,
  matchNavDestinations,
  mergeSearchHits,
  visibleApiMatch,
  type AdminSearchApiRow,
  type AdminSearchHit,
} from '../../utils/admin_search'

type SearchHit = AdminSearchHit & { meta: string }

const props = defineProps<{ lang: string }>()

const rootEl = ref<HTMLElement | null>(null)
const query = ref('')
const results = ref<SearchHit[]>([])
const searching = ref(false)
const open = ref(false)
const active = ref(0)
let timer: ReturnType<typeof setTimeout> | null = null
let req = 0

function onInput(event: Event) {
  query.value = nuiValueFromEvent(event) ?? ''
  schedule()
}

function schedule() {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    void runSearch()
  }, 220)
}

function withMeta(hit: AdminSearchHit): SearchHit {
  const bits =
    hit.kind === 'document'
      ? [hit.locale, hit.status].filter(Boolean)
      : hit.kind === 'term'
        ? [hit.taxonomy, hit.locale].filter(Boolean)
        : hit.kind === 'media'
          ? [hit.filename].filter(Boolean)
          : []
  return {
    ...hit,
    meta: bits.join(' · '),
  }
}

async function runSearch() {
  const q = query.value.trim()
  active.value = 0
  if (q.length < 2) {
    results.value = []
    open.value = false
    return
  }
  const id = ++req
  searching.value = true
  open.value = true
  const nav = matchNavDestinations(props.lang, q)
  try {
    const rows =
      (await adminApiGet<AdminSearchApiRow[]>(
        `/api/admin/search?q=${encodeURIComponent(q)}`
      )) ?? []
    if (id !== req) return
    const filtered = rows.filter(
      (row) => visibleApiMatch(row, q) || q.length >= 3
    )
    const apiHits = filtered
      .map((row) => mapApiSearchRow(props.lang, row))
      .filter((row): row is AdminSearchHit => row !== null)
    results.value = mergeSearchHits(nav, apiHits, 10).map(withMeta)
  } catch {
    if (id !== req) return
    results.value = mergeSearchHits(nav, [], 10).map(withMeta)
  } finally {
    if (id === req) searching.value = false
  }
}

function go(to: string) {
  open.value = false
  void navigateTo(to)
}

function onKeydown(event: KeyboardEvent) {
  if (!open.value || !results.value.length) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    active.value = (active.value + 1) % results.value.length
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    active.value =
      (active.value - 1 + results.value.length) % results.value.length
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const row = results.value[active.value]
    if (row) go(row.to)
  } else if (event.key === 'Escape') {
    open.value = false
  }
}

function onDocClick(event: MouseEvent) {
  if (!rootEl.value?.contains(event.target as Node)) open.value = false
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
.admin-dashboard-search {
  position: relative;
  margin-bottom: 1rem;
}

.admin-dashboard-search__label {
  display: block;
  margin-bottom: 0.35rem;
  font-family: var(--admin-mono);
  font-size: 0.65rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.admin-dashboard-search__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.75rem;
  align-items: center;
}

.admin-dashboard-search__hint {
  font-size: 0.75rem;
  white-space: nowrap;
}

.admin-dashboard-search__menu {
  position: absolute;
  z-index: 30;
  top: calc(100% + 0.35rem);
  left: 0;
  right: 0;
  max-height: 18rem;
  overflow: auto;
  padding: 0.35rem;
  background: var(--admin-surface-2);
  border: 1px solid var(--admin-border);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.4);
}

.admin-dashboard-search__empty {
  margin: 0;
  padding: 0.65rem 0.75rem;
  font-size: 0.85rem;
}

.admin-dashboard-search__item {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  width: 100%;
  padding: 0.55rem 0.7rem;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.admin-dashboard-search__item.is-active,
.admin-dashboard-search__item:hover {
  background: color-mix(in srgb, var(--admin-text) 8%, transparent);
}

.admin-dashboard-search__icon {
  flex-shrink: 0;
  display: inline-flex;
  width: 1rem;
  height: 1rem;
  color: var(--admin-muted);
  opacity: 0.9;
}

.admin-dashboard-search__icon svg {
  width: 100%;
  height: 100%;
  display: block;
}

.admin-dashboard-search__item.is-term .admin-dashboard-search__icon {
  color: var(--admin-accent, #6ea8fe);
}

.admin-dashboard-search__body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.admin-dashboard-search__title {
  font-size: 0.9rem;
  font-weight: 560;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.admin-dashboard-search__meta {
  font-size: 0.72rem;
}

.admin-dashboard-search__badge {
  flex-shrink: 0;
  padding: 0.1rem 0.35rem;
  border: 1px solid var(--admin-border);
  font-family: var(--admin-mono);
  font-size: 0.6rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--admin-muted);
}

.admin-dashboard-search__badge--term {
  border-color: color-mix(in srgb, var(--admin-accent, #6ea8fe) 45%, var(--admin-border));
  color: var(--admin-accent, #6ea8fe);
}

.admin-dashboard-search__badge--navigate {
  border-style: dashed;
}
</style>
