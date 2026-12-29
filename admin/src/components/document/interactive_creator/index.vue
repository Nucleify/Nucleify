<template>
  <Teleport to="body">
    <div
      class="admin-creator"
      :class="{ 'is-sidebar-open': sidebarOpen }"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive creator"
    >
      <div class="admin-creator-stage">
        <div class="admin-creator-viewport-bar">
          <button
            type="button"
            class="admin-control-btn admin-creator-exit"
            aria-label="Exit"
            title="Exit"
            @click="emit('exit')"
          >
            <nui-icon icon="mdi:exit-to-app" width="1.15em" height="1.15em" />
          </button>
          <AdminViewportToggle v-model="viewport" label="Preview size" />
          <p
            class="admin-creator-draft-badge"
            :class="{ 'is-live': statusBadge.live }"
          >
            {{ statusBadge.label }}
          </p>
          <p class="admin-creator-viewport-hint">
            Resizes the preview frame only — does not reload, so animations stay
            intact.
          </p>
        </div>
        <div
          class="admin-creator-device"
          :class="`is-${viewport}`"
        >
          <iframe
            v-if="previewUrl"
            ref="frameEl"
            :key="frameKey"
            class="admin-creator-frame"
            :class="{ 'is-booting': showBoot }"
            :src="previewUrl"
            title="Page preview"
            tabindex="-1"
            @load="onFrameLoad"
          />
          <div
            v-if="showBoot"
            class="admin-creator-boot"
            aria-busy="true"
            aria-live="polite"
          >
            <div class="admin-creator-boot-cube">
              <NucHoloCube focus="sdk" compact :faces="bootFaces" />
            </div>
            <div
              class="admin-creator-boot-loader"
              role="progressbar"
              aria-label="Loading preview"
            >
              <span class="admin-creator-boot-loader-bar" />
            </div>
          </div>
          <div v-else-if="showEmpty" class="admin-creator-empty">
            <AdminEmpty
              title="Preview not ready"
              description="Save a draft first, then open the interactive creator again."
            />
          </div>
        </div>
      </div>

      <aside
        class="admin-creator-sidebar"
        :class="{ 'is-locked': sidebarLocked }"
        :aria-hidden="sidebarOpen ? 'false' : 'true'"
        :aria-busy="sidebarLocked ? 'true' : undefined"
      >
        <div class="admin-creator-sidebar-head">
          <div class="admin-creator-sidebar-titles">
            <h2>Edit</h2>
            <p v-if="title && !loading" class="admin-creator-sidebar-meta">
              {{ title }}
            </p>
          </div>
          <div class="admin-creator-sidebar-head-actions">
            <button
              type="button"
              class="admin-overflow-trigger admin-creator-refresh"
              :class="{ 'is-spinning': refreshing }"
              :disabled="sidebarLocked || !previewUrl"
              :aria-label="refreshing ? 'Refreshing preview' : 'Refresh preview'"
              :title="refreshing ? 'Refreshing…' : 'Refresh'"
              @click="emit('refresh')"
            >
              <nui-icon
                class="admin-creator-refresh-icon"
                icon="mdi:refresh"
                width="1.15em"
                height="1.15em"
              />
            </button>
            <button
              type="button"
              class="admin-overflow-trigger"
              aria-label="Collapse editor"
              @click="sidebarOpen = false"
            >
              <span class="admin-overflow-trigger-icon" aria-hidden="true">›</span>
            </button>
          </div>
        </div>

        <div v-if="!loading" class="admin-creator-sidebar-actions">
          <button
            type="button"
            class="admin-control-btn"
            :disabled="sidebarLocked || draftDisabled"
            @click="emit('save-draft')"
          >
            {{ draftLabel }}
          </button>
          <button
            type="button"
            class="admin-control-btn admin-control-btn--filled"
            :disabled="sidebarLocked || publishDisabled"
            @click="emit('publish')"
          >
            {{ publishLabel }}
          </button>
          <button
            v-if="showUnpublish"
            type="button"
            class="admin-control-btn"
            :disabled="sidebarLocked || unpublishDisabled"
            @click="emit('unpublish')"
          >
            Unpublish
          </button>
        </div>

        <div class="admin-creator-sidebar-body">
          <div
            v-if="loading"
            class="admin-creator-sidebar-loading"
            aria-live="polite"
          >
            <AdminDocumentSkeleton
              sections
              :section-count="5"
              :side-fields="4"
              :checkboxes="4"
            />
          </div>
          <slot v-else />
        </div>
      </aside>

      <button
        v-if="!sidebarOpen"
        type="button"
        class="admin-creator-rail-toggle"
        @click="sidebarOpen = true"
      >
        Edit
      </button>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import NucHoloCube from '@shared_modules/nuc_cms/parts/holo_cube/index.vue'
import {
  BOOT_FACES as bootFaces,
  INTERACTIVE_CREATOR_DEFAULTS,
} from './constants'
import type { InteractiveCreatorEmit, InteractiveCreatorProps } from './types'
import { useInteractiveCreator } from './utils'

const props = withDefaults(
  defineProps<InteractiveCreatorProps>(),
  INTERACTIVE_CREATOR_DEFAULTS
)

const emit = defineEmits<InteractiveCreatorEmit>()

const {
  statusBadge,
  sidebarOpen,
  frameEl,
  viewport,
  showBoot,
  sidebarLocked,
  showEmpty,
  onFrameLoad,
} = useInteractiveCreator(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
