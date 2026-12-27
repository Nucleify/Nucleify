import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { AdminViewport } from '../../../ui/viewport'
import type {
  Ctx,
  InteractiveCreatorEmit,
  InteractiveCreatorProps,
} from '../types'
import { notifyFrameResize as notifyFrameResizeUtil } from './notify_frame_resize'
import { onFrameLoad as onFrameLoadUtil } from './on_frame_load'
import { onMessage as onMessageUtil } from './on_message'
import { pushLiveUpdate as pushLiveUpdateUtil } from './push_live_update'
import { scheduleLivePush as scheduleLivePushUtil } from './schedule_live_push'

export function useInteractiveCreator(
  props: InteractiveCreatorProps,
  emit: InteractiveCreatorEmit
) {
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

  const ctx: Ctx = {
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
    get pushTimer() {
      return pushTimer
    },
    set pushTimer(value) {
      pushTimer = value
    },
    get resizeTimer() {
      return resizeTimer
    },
    set resizeTimer(value) {
      resizeTimer = value
    },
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

  return {
    statusBadge,
    sidebarOpen,
    frameEl,
    viewport,
    showBoot,
    sidebarLocked,
    showEmpty,
    onFrameLoad,
  }
}
