<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="admin-cmdk"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div class="admin-cmdk-backdrop" @click="emit('close')" />
      <div class="admin-cmdk-panel">
        <input
          ref="inputEl"
          v-model="query"
          class="admin-cmdk-input"
          placeholder="Search pages, posts, categories, media…"
          @keydown.escape="emit('close')"
          @keydown.down.prevent="move(1)"
          @keydown.up.prevent="move(-1)"
          @keydown.enter.prevent="goActive"
        />
        <div class="admin-cmdk-list">
          <button
            v-for="(hit, i) in hits"
            :key="`${hit.kind}-${hit.id}`"
            type="button"
            class="admin-cmdk-item"
            :class="{
              'is-active': i === active,
              [`is-${hit.kind}`]: true,
            }"
            @click="go(hit)"
          >
            <span
              class="admin-cmdk-icon"
              aria-hidden="true"
              v-html="hit.icon"
            />
            <span class="admin-cmdk-body">
              <span class="admin-cmdk-title">{{ hit.title }}</span>
              <span
                v-if="hit.kind === 'document' && hit.status"
                class="admin-muted admin-cmdk-sub"
              >
                {{ [hit.locale, hit.status].filter(Boolean).join(' · ') }}
              </span>
            </span>
            <span
              class="admin-cmdk-badge"
              :class="`admin-cmdk-badge--${hit.kind}`"
            >
              {{ hit.badge }}
            </span>
          </button>
          <p v-if="query && !hits.length && !loading" class="admin-muted" style="padding: 0.75rem 1rem">
            No results.
          </p>
          <p v-if="loading" class="admin-muted" style="padding: 0.75rem 1rem">
            Searching…
          </p>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { adminApiGet } from '../../composables/use_api'
import {
  mapApiSearchRow,
  matchNavDestinations,
  mergeSearchHits,
  visibleApiMatch,
  type AdminSearchApiRow,
  type AdminSearchHit,
} from '../../utils/admin_search'

const props = defineProps<{
  open: boolean
  lang: string
}>()

const emit = defineEmits<{
  close: []
}>()

const query = ref('')
const hits = ref<AdminSearchHit[]>([])
const loading = ref(false)
const active = ref(0)
const inputEl = ref<HTMLInputElement | null>(null)
let timer: ReturnType<typeof setTimeout> | null = null

watch(
  () => props.open,
  async (open) => {
    if (!open) return
    query.value = ''
    hits.value = []
    active.value = 0
    await nextTick()
    inputEl.value?.focus()
  }
)

watch(query, (value) => {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => void runSearch(value), 220)
})

async function runSearch(value: string) {
  const q = value.trim()
  if (!q) {
    hits.value = []
    return
  }
  const nav = matchNavDestinations(props.lang, q)
  loading.value = true
  try {
    const rows =
      (await adminApiGet<AdminSearchApiRow[]>(
        `/api/admin/search?q=${encodeURIComponent(q)}`
      )) ?? []
    const strict = rows.filter((row) => visibleApiMatch(row, q))
    const apiRows = strict.length > 0 ? strict : q.length >= 3 ? rows : []
    const apiHits = apiRows
      .map((row) => mapApiSearchRow(props.lang, row))
      .filter((row): row is AdminSearchHit => row !== null)
    hits.value = mergeSearchHits(nav, apiHits)
    active.value = 0
  } catch {
    hits.value = mergeSearchHits(nav, [])
    active.value = 0
  } finally {
    loading.value = false
  }
}

function move(delta: number) {
  if (!hits.value.length) return
  active.value = (active.value + delta + hits.value.length) % hits.value.length
}

function goActive() {
  const hit = hits.value[active.value]
  if (hit) go(hit)
}

async function go(hit: AdminSearchHit) {
  emit('close')
  await navigateTo(hit.to)
}
</script>

<style lang="scss">
.admin-cmdk {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: start center;
  padding: 12vh 1rem 1rem;

  &-backdrop {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.55);
  }

  &-panel {
    position: relative;
    z-index: 1;
    width: min(100%, 32rem);
    background: var(--admin-surface);
    border: 1px solid var(--admin-border);
    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.45);
  }

  &-input {
    width: 100%;
    padding: 0.9rem 1rem;
    border: 0;
    border-bottom: 1px solid var(--admin-border);
    background: transparent;
    color: var(--admin-text);
    font: inherit;
    font-size: 1rem;
    outline: none;
  }

  &-list {
    max-height: 20rem;
    overflow: auto;
    padding: 0.35rem 0;
  }

  &-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    width: 100%;
    padding: 0.65rem 1rem;
    border: 0;
    background: transparent;
    color: var(--admin-text);
    font: inherit;
    text-align: left;
    cursor: pointer;

    &:hover,
    &.is-active {
      background: var(--admin-surface-2);
    }
  }

  &-icon {
    flex-shrink: 0;
    display: inline-flex;
    width: 1rem;
    height: 1rem;
    color: var(--admin-muted);
    opacity: 0.9;

    svg {
      width: 100%;
      height: 100%;
      display: block;
    }
  }

  &-item {
    &.is-active .admin-cmdk-icon,
    &:hover .admin-cmdk-icon {
      color: var(--admin-text);
      opacity: 1;
    }

    &.is-term .admin-cmdk-icon {
      color: var(--admin-accent, #6ea8fe);
    }
  }

  &-body {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
  }

  &-title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &-sub {
    font-size: 0.72rem;
  }

  &-badge {
    flex-shrink: 0;
    padding: 0.12rem 0.4rem;
    border: 1px solid var(--admin-border);
    font-family: var(--admin-mono);
    font-size: 0.62rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--admin-muted);

    &--term {
      border-color: color-mix(in srgb, var(--admin-accent, #6ea8fe) 45%, var(--admin-border));
      color: var(--admin-accent, #6ea8fe);
    }

    &--navigate {
      border-style: dashed;
    }
  }
}
</style>
