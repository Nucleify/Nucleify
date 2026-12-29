import type { AdminAction } from '@admin'
import { useDocumentForm } from '@admin'
import { navigateTo, useHead, useRoute, useRuntimeConfig } from '#imports'
import { computed, onMounted, ref } from 'vue'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function usePostEditPage() {
  useHead({ title: 'Post' })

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
  } = useDocumentForm('posts')

  const fields = computed(() => collectionConfig.value?.fields ?? [])
  const canPreview = computed(() =>
    Boolean(documentId.value || model.value.slug)
  )
  const confirmTrash = ref(false)

  const crumbs = computed(() => [
    { label: 'Collections' },
    { label: 'Posts', to: `/${lang.value}/collections/posts` },
    { label: isNew.value ? 'New' : String(model.value.title || 'Edit') },
  ])

  const headerTitle = computed(() =>
    String(model.value.title || (isNew.value ? 'New post' : 'Post'))
  )
  const headerMeta = computed(() => {
    const slug = String(model.value.slug || '—')
    const locale = String(model.value.locale || 'en')
    return `${slug} · ${locale}`
  })

  const moreActions = computed((): AdminAction[] => [
    {
      id: 'schedule',
      label: 'Schedule…',
      disabled: saving.value,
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
      id: 'permalink',
      label: 'Copy permalink',
      onClick: async () => {
        const path = `/${model.value.locale || 'en'}/blog/${model.value.slug || ''}`
        await navigator.clipboard.writeText(path)
        flashToast('Permalink copied.', 'success')
      },
    },
    {
      id: 'live',
      label: 'Open live',
      onClick: () => {
        const webOrigin =
          String(
            (config.public as { webOrigin?: string }).webOrigin || ''
          ).replace(/\/$/, '') || 'http://localhost:3000'
        window.open(
          `${webOrigin}/${model.value.locale || 'en'}/blog/${model.value.slug || ''}`,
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
        a.download = `${model.value.slug || 'post'}.json`
        a.click()
        URL.revokeObjectURL(url)
      },
    },
    {
      id: 'duplicate',
      label: 'Duplicate',
      disabled: !documentId.value,
      onClick: async () => {
        try {
          const doc = resolveApiHandleData<Record<string, unknown>>(await apiRequest<Record<string, unknown>>(
            '/api/admin/collections/posts',
            'POST',
            {
              title: `${model.value.title} (copy)`,
              slug: `${model.value.slug}-copy`,
              locale: model.value.locale,
              status: 'draft',
              data: {
                version: 1,
                body: model.value.body,
                excerpt: model.value.excerpt,
                featuredImage: model.value.featuredImage,
                seo: model.value.seo,
              },
            }
          ))
          if (doc?.id) {
            flashToast('Duplicated.', 'success')
            await navigateTo(`/${lang.value}/collections/posts/${doc.id}`)
          }
        } catch (e) {
          flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't duplicate this post. Try again."), 'error')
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
    model.value = next
    markDirty()
  }

  async function onDraft() {
    const doc = await saveDraft()
    if (doc && isNew.value) {
      await navigateTo(`/${lang.value}/collections/posts/${doc.id}`, {
        replace: true,
      })
    }
  }

  async function onPublish() {
    const doc = documentId.value ? await publish() : await save('published')
    if (doc && isNew.value) {
      await navigateTo(`/${lang.value}/collections/posts/${doc.id}`, {
        replace: true,
      })
    }
  }

  async function onUnpublish() {
    await unpublish()
  }

  async function onPreview() {
    const result = await preview()
    if (!result?.path) return
    const webOrigin =
      String(
        (config.public as { webOrigin?: string }).webOrigin || ''
      ).replace(/\/$/, '') || 'http://localhost:3000'
    window.open(`${webOrigin}${result.path}`, '_blank', 'noopener,noreferrer')
  }

  async function doTrash() {
    confirmTrash.value = false
    const deleted = await remove(false)
    if (deleted) await navigateTo(`/${lang.value}/collections/posts`)
  }

  async function reloadDoc() {
    if (!documentId.value) return
    await load(documentId.value)
  }

  async function onOverwrite() {
    await save(undefined)
  }

  onMounted(() => {
    if (isNew.value) resetCreate()
    else void load(idParam.value)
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
    confirmTrash,
    crumbs,
    headerTitle,
    headerMeta,
    moreActions,
    onModel,
    onDraft,
    onPublish,
    onUnpublish,
    onPreview,
    doTrash,
    reloadDoc,
    onOverwrite,
  }
}
