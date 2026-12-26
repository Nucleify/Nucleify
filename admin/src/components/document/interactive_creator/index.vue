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
import { notifyFrameResize as notifyFrameResizeUtil, pushLiveUpdate as pushLiveUpdateUtil, scheduleLivePush as scheduleLivePushUtil, onFrameLoad as onFrameLoadUtil, onMessage as onMessageUtil } from './utils'
import { isPreviewReadyMessage, previewUpdateMessage, type NucHomeModuleLaneId, type PreviewLivePayload } from '@shared_modules'

import NucHoloCube from '@shared_modules/nuc_cms/parts/holo_cube/index.vue'

import type { AdminViewport } from '../../ui/viewport'

const bootFaces: Array<{ id: NucHomeModuleLaneId; label: string }> = [
  { id: 'ui', label: 'UI' },
  { id: 'sdk', label: 'SDK' },
  { id: 'data', label: 'Data' },
]

const props = withDefaults(
  defineProps<{
    previewUrl?: string
    frameKey?: string | number
    refreshing?: boolean
    /** Full sidebar gate — spinner only until doc/fields are ready. */
    loading?: boolean
    title?: string
    draftLabel?: string
    publishLabel?: string
    draftDisabled?: boolean
    publishDisabled?: boolean
    unpublishDisabled?: boolean
    showUnpublish?: boolean
    livePayload?: PreviewLivePayload | null
    targetOrigin?: string
    status?: string
    dirty?: boolean
    hasDraft?: boolean
  }>(),
  {
    previewUrl: '',
    frameKey: 0,
    refreshing: false,
    loading: false,
    title: '',
    draftLabel: 'Save draft',
    publishLabel: 'Publish',
    draftDisabled: false,
    publishDisabled: false,
    unpublishDisabled: false,
    showUnpublish: false,
    livePayload: null,
    targetOrigin: '',
    status: '',
    dirty: false,
    hasDraft: false,
  }
)

const statusBadge = computed(() => {
  if (props.dirty) return { label: 'Unsaved changes', live: false }
  if (props.status === 'published' && props.hasDraft) {
    return { label: 'Draft saved — publish to go live', live: false }
  }
  if (props.status === 'published') return { label: 'Published', live: true }
  if (props.status === 'scheduled') {
    return { label: 'Scheduled — not live yet', live: false }
  }
  return { label: 'Draft preview — not published', live: false }
})

const emit = defineEmits<{
  refresh: []
  exit: []
  'save-draft': []
  publish: []
  unpublish: []
}>()

const sidebarOpen = ref(true)

const frameEl = ref<HTMLIFrameElement | null>(null)

/** Iframe can receive live postMessage (document loaded). */
const frameListening = ref(false)

/** Preview content is in the iframe — drop the cube so iris/section motion can play. */
const framePainted = ref(false)

const viewport = ref<AdminViewport>('desktop')

/** Cube loader while doc/preview boot — not the empty "Preview not ready" state. */
const showBoot = computed(() => {
  if (props.loading || props.refreshing) return true
  if (props.previewUrl && !framePainted.value) return true
  return false
})

/** Lock sidebar fields/buttons until preview paint (and during doc/refresh). */
const sidebarLocked = computed(() => {
  if (props.loading || props.refreshing) return true
  if (props.previewUrl && !framePainted.value) return true
  return false
})

/** Only after boot settled and preview URL is still missing. */
const showEmpty = computed(
  () => !props.loading && !props.refreshing && !props.previewUrl
)

let pushTimer: ReturnType<typeof setTimeout> | null = null

let resizeTimer: ReturnType<typeof setTimeout> | null = null

const resolvedOrigin = computed(() => {
  if (props.targetOrigin) return props.targetOrigin.replace(/\/$/, '')
  try {
    return props.previewUrl ? new URL(props.previewUrl).origin : '*'
  } catch {
    return '*'
  }
})

const ctx: Record<string, any> = {
  bootFaces,
  props,
  statusBadge,
  emit,
  sidebarOpen,
  frameEl,
  frameListening,
  framePainted,
  viewport,
  showBoot,
  sidebarLocked,
  showEmpty,
  get pushTimer() { return pushTimer },
  set pushTimer(value) { pushTimer = value },
  get resizeTimer() { return resizeTimer },
  set resizeTimer(value) { resizeTimer = value },
  resolvedOrigin,
  notifyFrameResize,
  pushLiveUpdate,
  scheduleLivePush,
  onFrameLoad,
  onMessage,
}

function notifyFrameResize() {
  return notifyFrameResizeUtil(ctx)
}

function pushLiveUpdate() {
  return pushLiveUpdateUtil(ctx)
}

function scheduleLivePush() {
  return scheduleLivePushUtil(ctx)
}

function onFrameLoad() {
  return onFrameLoadUtil(ctx)
}

function onMessage(event: MessageEvent) {
  return onMessageUtil(ctx, event)
}

watch(viewport, async () => {
  await nextTick()
  notifyFrameResize()
})

watch(sidebarOpen, async () => {
  await nextTick()
  notifyFrameResize()
})

watch(
  () => props.previewUrl,
  (url) => {
    frameListening.value = false
    framePainted.value = false
    if (url && !sidebarOpen.value) sidebarOpen.value = true
  }
)

watch(
  () => props.frameKey,
  () => {
    frameListening.value = false
    framePainted.value = false
  }
)

watch(
  () => props.livePayload,
  () => {
    scheduleLivePush()
  },
  { deep: true }
)

onMounted(() => {
  document.documentElement.classList.add('admin-creator-active')
  window.addEventListener('message', onMessage)
})

onBeforeUnmount(() => {
  document.documentElement.classList.remove('admin-creator-active')
  window.removeEventListener('message', onMessage)
  if (pushTimer) clearTimeout(pushTimer)
  if (resizeTimer) clearTimeout(resizeTimer)
})
</script>

<style lang="scss">
@use './index';
</style>
