import { useAdminToast, useDocumentForm } from '@admin'
import type { PreviewLivePayload } from '@shared_modules'
import {
  navigateTo,
  onBeforeRouteLeave,
  useHead,
  useRoute,
  useRuntimeConfig,
} from '#imports'
import { computed, onMounted, ref } from 'vue'

export function usePageCreatorPage() {
  useHead({ title: 'Interactive creator' })

  const route = useRoute()
  const config = useRuntimeConfig()
  const toast = useAdminToast()
  const lang = computed(() => String(route.params.lang || 'en'))
  const idParam = computed(() => String(route.params.id || ''))

  const {
    config: collectionConfig,
    model,
    documentId,
    loading,
    saving,
    dirty,
    hasDraft,
    conflict,
    error,
    load,
    save,
    saveDraft,
    publish,
    unpublish,
    preview,
    markDirty,
  } = useDocumentForm('pages')

  const fields = computed(() => collectionConfig.value?.fields ?? [])
  const previewUrl = ref('')
  const frameKey = ref(0)
  const creatorRefreshing = ref(false)
  const leaveOpen = ref(false)
  let pendingTo: string | null = null

  // Gate first paint before onMounted — otherwise fields (sync) + loading=false
  // flash the empty form for a frame.
  loading.value = true

  /** Sidebar form only — do not wait on preview iframe boot (that made the list pop in late). */
  const sidebarLoading = computed(
    () => loading.value || fields.value.length === 0
  )

  const headerMeta = computed(() => {
    const slug = String(model.value.slug || '—')
    const locale = String(model.value.locale || 'en')
    return `${slug} · ${locale}`
  })

  function webOrigin() {
    return (
      String(
        (config.public as { webOrigin?: string }).webOrigin || ''
      ).replace(/\/$/, '') || 'https://dev.nucleify.io'
    )
  }

  const creatorLivePayload = computed(
    (): PreviewLivePayload => ({
      sections: (Array.isArray(model.value.sections)
        ? model.value.sections
        : []) as PreviewLivePayload['sections'],
      title: String(model.value.title || ''),
      slug: String(model.value.slug || ''),
      template: String(model.value.template || 'rail'),
      enableIris: model.value.enableIris !== false,
      showMenu: model.value.showMenu === true,
      menuSlug: String(model.value.menuSlug || 'primary'),
      showRail: model.value.showRail !== false,
      showShear: model.value.showShear !== false,
      showFooter: model.value.showFooter !== false,
      footerMenuSlug: String(model.value.footerMenuSlug || 'footer'),
      footerTemplate: String(model.value.footerTemplate || 'home'),
    })
  )

  const editorPath = computed(
    () =>
      `/${lang.value}/collections/pages/${documentId.value || idParam.value}`
  )

  async function buildPreviewUrl() {
    const result = await preview()
    if (!result?.path) return ''
    const url = new URL(result.path, webOrigin())
    // Hide in-frame draft banner — creator shows it in the viewport bar.
    url.searchParams.set('embed', '1')
    return url.toString()
  }

  async function bootPreview() {
    if (!documentId.value) return
    creatorRefreshing.value = true
    try {
      const url = await buildPreviewUrl()
      if (!url) {
        toast.error('Could not open preview. Save a draft first.')
        await navigateTo(editorPath.value, { replace: true })
        return
      }
      previewUrl.value = url
      frameKey.value += 1
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to load preview'
      error.value = message
      toast.error(message)
    } finally {
      creatorRefreshing.value = false
    }
  }

  async function refreshCreatorPreview() {
    creatorRefreshing.value = true
    try {
      if (dirty.value) await save(undefined, { silent: true })
      const url = await buildPreviewUrl()
      if (!url) return
      previewUrl.value = url
      frameKey.value += 1
    } catch (e) {
      const message =
        e instanceof Error ? e.message : 'Failed to refresh preview'
      error.value = message
      toast.error(message)
    } finally {
      creatorRefreshing.value = false
    }
  }

  async function onCreatorDraft() {
    await saveDraft()
    await refreshCreatorPreview()
  }

  async function onCreatorPublish() {
    if (documentId.value) await publish()
    else await save('published')
    await refreshCreatorPreview()
  }

  async function onUnpublish() {
    await unpublish()
  }

  function onModel(next: typeof model.value) {
    model.value = next
    markDirty()
  }

  async function reloadDoc() {
    if (!documentId.value) return
    await load(documentId.value)
  }

  async function onOverwrite() {
    await save(undefined)
  }

  function exitCreator() {
    void navigateTo(editorPath.value)
  }

  function confirmLeave() {
    leaveOpen.value = false
    dirty.value = false
    if (pendingTo) void navigateTo(pendingTo)
    pendingTo = null
  }

  onBeforeRouteLeave((to) => {
    if (!dirty.value) return true
    pendingTo = to.fullPath
    leaveOpen.value = true
    return false
  })

  onMounted(async () => {
    if (!idParam.value || idParam.value === 'new') {
      await navigateTo(`/${lang.value}/collections/pages/new`, {
        replace: true,
      })
      return
    }
    await load(idParam.value)
    // Preview boots after the form — sidebar list stays visible as soon as the doc loads.
    void bootPreview()
  })

  return {
    model,
    saving,
    dirty,
    hasDraft,
    conflict,
    error,
    fields,
    previewUrl,
    frameKey,
    creatorRefreshing,
    leaveOpen,
    sidebarLoading,
    headerMeta,
    webOrigin,
    creatorLivePayload,
    refreshCreatorPreview,
    onCreatorDraft,
    onCreatorPublish,
    onUnpublish,
    onModel,
    reloadDoc,
    onOverwrite,
    exitCreator,
    confirmLeave,
  }
}
