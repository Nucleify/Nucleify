import type { AdminAction } from '@admin'
import { useDocumentForm } from '@admin'
import {
  navigateTo,
  onBeforeRouteLeave,
  useHead,
  useRoute,
  useRuntimeConfig,
} from '#imports'
import { computed, onMounted, ref } from 'vue'
import type { PageRevision } from './types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function usePageEditPage() {
  useHead({ title: 'Page' })

  const route = useRoute()
  const config = useRuntimeConfig()
  const lang = computed(() => String(route.params.lang || 'en'))
  const idParam = computed(() => String(route.params.id || ''))
  const isNew = computed(() => idParam.value === 'new')

  const {
    config: collectionConfig,
    model,
    documentId,
    loading,
    saving,
    dirty,
    conflict,
    error,
    load,
    resetCreate,
    save,
    saveDraft,
    publish,
    unpublish,
    preview,
    remove,
    markDirty,
  } = useDocumentForm('pages')

  const fields = computed(() => collectionConfig.value?.fields ?? [])
  const canPreview = computed(() =>
    Boolean(documentId.value || model.value.slug)
  )
  const revisions = ref<PageRevision[]>([])
  const revisionsOpen = ref(false)
  const confirmTrash = ref(false)
  const leaveOpen = ref(false)
  const locked = ref(false)
  let pendingTo: string | null = null

  const crumbs = computed(() => [
    { label: 'Collections' },
    { label: 'Pages', to: `/${lang.value}/collections/pages` },
    { label: isNew.value ? 'New' : String(model.value.title || 'Edit') },
  ])

  const headerTitle = computed(() =>
    String(model.value.title || (isNew.value ? 'New page' : 'Page'))
  )
  const headerMeta = computed(() => {
    const slug = String(model.value.slug || '—')
    const locale = String(model.value.locale || 'en')
    return `${slug} · ${locale}${locked.value ? ' · locked' : ''}`
  })

  const savedLabel = computed(() => {
    if (dirty.value) return ''
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })
  })

  const creatorHref = computed(() => {
    const id = documentId.value || (!isNew.value ? idParam.value : '')
    if (!id) return ''
    return `/${lang.value}/collections/pages/${id}/creator`
  })

  async function openCreator() {
    if (!creatorHref.value) {
      flashToast('Save a draft first, then open the interactive creator.', 'error')
      return
    }
    await navigateTo(creatorHref.value)
  }

  function webOrigin() {
    return (
      String(
        (config.public as { webOrigin?: string }).webOrigin || ''
      ).replace(/\/$/, '') || 'http://127.0.0.1:7777'
    )
  }

  const moreActions = computed((): AdminAction[] => [
    {
      id: 'creator',
      label: 'Interactive creator',
      disabled:
        saving.value ||
        loading.value ||
        !canPreview.value ||
        !creatorHref.value,
      onClick: async () => {
        if (!creatorHref.value) return
        await navigateTo(creatorHref.value)
      },
    },
    {
      id: 'schedule',
      label: 'Schedule…',
      disabled: saving.value || locked.value,
      onClick: async () => {
        const when = window.prompt(
          'Publish at (ISO datetime)',
          model.value.publishedAt || new Date().toISOString()
        )
        if (!when) return
        model.value = {
          ...model.value,
          publishedAt: when,
          status: 'scheduled',
        }
        markDirty()
        await save('scheduled')
      },
    },
    {
      id: 'revision',
      label: 'Save revision',
      disabled: !documentId.value || saving.value,
      onClick: () => saveRevision(),
    },
    {
      id: 'revisions',
      label: 'Revisions…',
      disabled: !documentId.value,
      onClick: () => {
        revisionsOpen.value = true
      },
    },
    {
      id: 'permalink',
      label: 'Copy permalink',
      onClick: async () => {
        const path = `/${model.value.locale || 'en'}/${model.value.slug || ''}`
        await navigator.clipboard.writeText(path)
        flashToast('Permalink copied.', 'success')
      },
    },
    {
      id: 'live',
      label: 'Open live',
      onClick: () => {
        window.open(
          `${webOrigin()}/${model.value.locale || 'en'}/${model.value.slug || ''}`,
          '_blank',
          'noopener,noreferrer'
        )
      },
    },
    {
      id: 'export',
      label: 'Export JSON',
      onClick: () => {
        const blob = new Blob([JSON.stringify(model.value, null, 2)], {
          type: 'application/json',
        })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${model.value.slug || 'page'}.json`
        a.click()
        URL.revokeObjectURL(url)
      },
    },
    {
      id: 'locale',
      label: 'Copy from locale…',
      disabled: !documentId.value,
      onClick: async () => {
        const from = window.prompt('Copy content from locale code', 'en')
        if (!from || !documentId.value) return
        await apiRequest(
          `/api/admin/collections/pages/${documentId.value}/copy-locale`,
          'POST',
          { fromLocale: from }
        ).catch(() => null)
        await load(documentId.value)
        flashToast('Requested locale copy (if supported).', 'info')
      },
    },
    {
      id: 'lock',
      label: locked.value ? 'Unlock editing' : 'Lock editing',
      onClick: () => {
        locked.value = !locked.value
        flashToast(locked.value ? 'Editing locked.' : 'Editing unlocked.', 'info')
      },
    },
    {
      id: 'duplicate',
      label: 'Duplicate',
      disabled: !documentId.value,
      onClick: async () => {
        try {
          const doc = resolveApiHandleData<Record<string, unknown>>(await apiRequest<Record<string, unknown>>(
            '/api/admin/collections/pages',
            'POST',
            {
              title: `${model.value.title} (copy)`,
              slug: `${model.value.slug}-copy`,
              locale: model.value.locale,
              status: 'draft',
              data: {
                version: 1,
                sections: model.value.sections,
                seo: model.value.seo,
                enableIris: model.value.enableIris,
                showMenu: model.value.showMenu,
                menuSlug: model.value.menuSlug,
                showRail: model.value.showRail,
                showShear: model.value.showShear,
                showFooter: model.value.showFooter,
                footerMenuSlug: model.value.footerMenuSlug,
                footerTemplate: model.value.footerTemplate,
              },
            }
          ))
          if (doc?.id) {
            flashToast('Duplicated.', 'success')
            await navigateTo(`/${lang.value}/collections/pages/${doc.id}`)
          }
        } catch (e) {
          flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't duplicate this page. Try again."), 'error')
        }
      },
    },
    {
      id: 'trash',
      label: 'Trash',
      danger: true,
      disabled: !documentId.value || saving.value,
      onClick: () => {
        confirmTrash.value = true
      },
    },
  ])

  function onModel(next: typeof model.value) {
    if (locked.value) {
      flashToast('Editing is locked.', 'info')
      return
    }
    model.value = next
    markDirty()
  }

  async function refreshRevisions() {
    if (!documentId.value) {
      revisions.value = []
      return
    }
    try {
      revisions.value =
        (resolveApiHandleData(await apiRequest(
          `/api/admin/collections/pages/${documentId.value}/revisions`
        ))) ?? []
    } catch {
      revisions.value = []
    }
  }

  async function onDraft() {
    const doc = await saveDraft()
    if (doc && isNew.value) {
      await navigateTo(`/${lang.value}/collections/pages/${doc.id}`, {
        replace: true,
      })
    }
    await refreshRevisions()
  }

  async function onPublish() {
    const doc = documentId.value ? await publish() : await save('published')
    if (doc && isNew.value) {
      await navigateTo(`/${lang.value}/collections/pages/${doc.id}`, {
        replace: true,
      })
    }
    await refreshRevisions()
  }

  async function onUnpublish() {
    await unpublish()
  }

  async function onPreview() {
    const result = await preview()
    if (!result?.path) return
    window.open(
      `${webOrigin()}${result.path}`,
      '_blank',
      'noopener,noreferrer'
    )
  }

  async function doTrash() {
    confirmTrash.value = false
    const deleted = await remove(false)
    if (deleted) await navigateTo(`/${lang.value}/collections/pages`)
  }

  async function saveRevision() {
    if (!documentId.value) return
    try {
      await save(undefined, { silent: true })
      resolveApiHandleData(await apiRequest(
        `/api/admin/collections/pages/${documentId.value}/revisions`,
        'POST',
        { note: 'Manual revision' }
      ))
      await refreshRevisions()
      flashToast('Revision saved.', 'success')
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't save revision. Try again."), 'error')
    }
  }

  async function restoreRevision(revisionId: string) {
    if (!documentId.value) return
    try {
      resolveApiHandleData(await apiRequest(
        `/api/admin/collections/pages/${documentId.value}/revisions/${revisionId}/restore`,
        'POST'
      ))
      await load(documentId.value)
      await refreshRevisions()
      flashToast('Revision restored.', 'success')
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't restore revision. Try again."), 'error')
    }
  }

  async function reloadDoc() {
    if (!documentId.value) return
    await load(documentId.value)
  }

  async function onOverwrite() {
    await save(undefined)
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
    if (isNew.value) resetCreate()
    else {
      await load(idParam.value)
      await refreshRevisions()
    }
  })

  return {
    model,
    loading,
    saving,
    dirty,
    conflict,
    error,
    fields,
    canPreview,
    revisions,
    revisionsOpen,
    confirmTrash,
    leaveOpen,
    crumbs,
    headerTitle,
    headerMeta,
    savedLabel,
    creatorHref,
    openCreator,
    moreActions,
    onModel,
    onDraft,
    onPublish,
    onUnpublish,
    onPreview,
    doTrash,
    saveRevision,
    restoreRevision,
    reloadDoc,
    onOverwrite,
    confirmLeave,
  }
}
