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
import { runSearch as runSearchUtil, move as moveUtil, goActive as goActiveUtil, go as goUtil } from './utils'
import { adminApiGet } from '../../../composables/use_api'

import {
  mapApiSearchRow,
  matchNavDestinations,
  mergeSearchHits,
  visibleApiMatch,
  type AdminSearchApiRow,
  type AdminSearchHit,
} from '../../../utils/admin_search'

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

const ctx: Record<string, any> = {
  props,
  emit,
  query,
  hits,
  loading,
  active,
  inputEl,
  get timer() { return timer },
  set timer(value) { timer = value },
  runSearch,
  move,
  goActive,
  go,
}

async function runSearch(value: string) {
  return runSearchUtil(ctx, value)
}

function move(delta: number) {
  return moveUtil(ctx, delta)
}

function goActive() {
  return goActiveUtil(ctx)
}

async function go(hit: AdminSearchHit) {
  return goUtil(ctx, hit)
}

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
</script>

<style lang="scss">
@use './index';
</style>
