import { useRoute, useRuntimeConfig, useSeoMeta } from 'nuxt/app'
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watchEffect,
} from 'vue'

import { applyLivePayload } from './apply_live_payload'
import { VARIANT_BY_SLUG } from './constants'
import { normalizeSections } from './normalize_sections'
import { useFramePage } from '../use_frame_page'

import {
  isPreviewUpdateMessage,
  previewReadyMessage,
} from '../../cms/preview_live'
import type { PageSection } from '../../cms/validate_layout'

/**
 * Load a draft CMS document via preview token into the marketing frame.
 * Also accepts live postMessage updates from the admin interactive creator
 * (no publish / no draft save required for preview refresh).
 */
export function usePreviewFramePage() {
  const route = useRoute()
  const config = useRuntimeConfig()
  const frame = useFramePage()

  const lang = computed(() => String(route.params.lang || 'en'))
  const slug = computed(() => String(route.params.slug || ''))
  const token = computed(() => String(route.query.token || ''))

  const pending = ref(true)
  const error = ref('')
  const title = ref('')
  const liveActive = ref(false)

  const adminOrigin = computed(
    () =>
      String(
        (config.public as { adminOrigin?: string }).adminOrigin || ''
      ).replace(/\/$/, '') || 'http://localhost:8888'
  )
  const isLocal = computed(
    () =>
      String((config.public as { appEnv?: string }).appEnv || '') === 'local'
  )

  useSeoMeta({
    title: () => (title.value ? `Preview: ${title.value}` : 'Preview'),
    robots: 'noindex,nofollow',
  })

  function isTrustedAdminOrigin(origin: string): boolean {
    if (
      origin === adminOrigin.value ||
      origin === 'https://admin.nucleify.io' ||
      origin === 'https://www.admin.nucleify.io'
    ) {
      return true
    }
    if (!isLocal.value) return false
    return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
  }

  let announcedPaint = false

  function postReady() {
    if (!import.meta.client) return
    const target = isLocal.value ? '*' : adminOrigin.value
    window.parent?.postMessage(previewReadyMessage(), target)
  }

  /** Drop the creator cube once the first panel exists — iris must stay visible. */
  async function waitForPreviewContent(root: HTMLElement | null) {
    if (!root) return
    for (let i = 0; i < 90; i++) {
      if (root.querySelector('.nuc-scroller .nuc-panel')) return
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve())
      })
    }
  }

  async function announceWhenPainted() {
    if (!import.meta.client || announcedPaint) return
    await nextTick()
    const root = document.querySelector('.nuc-frame') as HTMLElement | null
    await waitForPreviewContent(root)
    if (announcedPaint) return
    announcedPaint = true
    postReady()
  }

  function onMessage(event: MessageEvent) {
    if (!isTrustedAdminOrigin(event.origin)) return
    if (!isPreviewUpdateMessage(event.data)) return
    liveActive.value = true
    error.value = ''
    pending.value = false
    applyLivePayload(frame, slug.value, event.data.payload, title)
    void announceWhenPainted()
  }

  onMounted(() => {
    window.addEventListener('message', onMessage)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('message', onMessage)
  })

  watchEffect(async () => {
    if (liveActive.value) return

    pending.value = true
    error.value = ''
    title.value = ''
    announcedPaint = false

    frame.value = {
      sections: [],
      railAriaLabel: 'Sections',
      variant: 'auto',
      pending: true,
      template: 'rail',
      enableIris: true,
      showMenu: false,
      menuSlug: 'primary',
      showRail: true,
      showShear: true,
      showFooter: true,
      footerMenuSlug: '',
      footerTemplate: 'home',
      softRevealTick: 0,
    }

    if (!slug.value || !token.value) {
      error.value = 'Missing preview token'
      pending.value = false
      frame.value = { ...frame.value, pending: false }
      void announceWhenPainted()
      return
    }

    try {
      const res = await $fetch<{
        data?: {
          sections?: PageSection[]
          body?: Record<string, unknown>[]
          title?: string
          template?: string
          enableIris?: boolean
          showMenu?: boolean
          menuSlug?: string
          showRail?: boolean
          showShear?: boolean
          showFooter?: boolean
          footerMenuSlug?: string
          footerTemplate?: string
        }
      }>(`/api/public/preview/${encodeURIComponent(slug.value)}`, {
        query: { token: token.value, locale: lang.value },
      })

      if (liveActive.value) return

      const sections = normalizeSections(res?.data?.sections)
      title.value = String(res?.data?.title || slug.value)
      frame.value = {
        sections,
        railAriaLabel: 'Sections',
        variant: VARIANT_BY_SLUG[slug.value] ?? 'auto',
        pending: false,
        template: String(res?.data?.template || 'rail').trim() || 'rail',
        enableIris: res?.data?.enableIris !== false,
        showMenu: res?.data?.showMenu === true,
        menuSlug: String(res?.data?.menuSlug || 'primary').trim() || 'primary',
        showRail: res?.data?.showRail !== false,
        showShear: res?.data?.showShear !== false,
        showFooter: res?.data?.showFooter !== false,
        footerMenuSlug: String(res?.data?.footerMenuSlug || '').trim(),
        footerTemplate:
          String(res?.data?.footerTemplate || 'home').trim() || 'home',
        softRevealTick: 0,
      }
      void announceWhenPainted()
    } catch (e) {
      if (liveActive.value) return
      error.value = e instanceof Error ? e.message : 'Preview failed'
      frame.value = {
        sections: [],
        railAriaLabel: 'Sections',
        variant: 'auto',
        pending: false,
        template: 'rail',
        enableIris: true,
        showMenu: false,
        menuSlug: 'primary',
        showRail: true,
        showShear: true,
        showFooter: true,
        footerMenuSlug: '',
        footerTemplate: 'home',
        softRevealTick: 0,
      }
      void announceWhenPainted()
    } finally {
      if (!liveActive.value) pending.value = false
    }
  })

  return { pending, error, title, lang, slug, frame }
}
