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
import type { CommandPaletteEmit, CommandPaletteProps } from './types'
import { useCommandPalette } from './utils'

const props = defineProps<CommandPaletteProps>()

const emit = defineEmits<CommandPaletteEmit>()

const { query, hits, loading, active, inputEl, move, goActive, go } =
  useCommandPalette(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
