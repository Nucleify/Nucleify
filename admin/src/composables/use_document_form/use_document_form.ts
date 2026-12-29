import {
  apiRequest,
  flashToast,
  getCollectionConfig,
  resolveApiHandleData,
  type CollectionConfig,
} from '@shared_modules'

import { emptyModel } from './empty_model'
import { fromDocument } from './from_document'
import { toPayload } from './to_payload'
import type { CmsDocumentRow, DocumentFormModel } from './types'

export function useDocumentForm(collectionSlug: string) {
  const config = computed<CollectionConfig | undefined>(() =>
    getCollectionConfig(collectionSlug)
  )
  const model = ref<DocumentFormModel>(emptyModel())
  const documentId = ref<string | null>(null)
  const updatedAt = ref<string | null>(null)
  const loading = ref(false)
  const saving = ref(false)
  const dirty = ref(false)
  const error = ref('')
  const ok = ref('')
  const conflict = ref(false)
  const hasDraft = ref(false)

  let autosaveTimer: ReturnType<typeof setTimeout> | null = null

  const colUrl = (sub = '') =>
    `/api/admin/collections/${encodeURIComponent(collectionSlug)}${sub ? `/${sub}` : ''}`

  function applyDoc(doc: CmsDocumentRow) {
    documentId.value = doc.id
    updatedAt.value = doc.updated_at ?? null
    model.value = fromDocument(doc)
    hasDraft.value = doc.has_draft === true
    dirty.value = false
  }

  /** Save edits without taking a live document offline. */
  function saveDraft() {
    return save(model.value.status === 'published' ? undefined : 'draft')
  }

  function markDirty() {
    dirty.value = true
    ok.value = ''
    scheduleAutosave()
  }

  function scheduleAutosave() {
    if (!documentId.value) return
    if (autosaveTimer) clearTimeout(autosaveTimer)
    autosaveTimer = setTimeout(() => {
      void save(undefined, { silent: true })
    }, 45_000)
  }

  async function load(id: string) {
    loading.value = true
    error.value = ''
    ok.value = ''
    conflict.value = false
    try {
      const doc = resolveApiHandleData<CmsDocumentRow>(await apiRequest<CmsDocumentRow>(
        colUrl(encodeURIComponent(id))
      ))
      applyDoc(doc)
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load document'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't load this document. Try refreshing."), 'error')
    } finally {
      loading.value = false
    }
  }

  function resetCreate(locale = 'en') {
    documentId.value = null
    updatedAt.value = null
    model.value = { ...emptyModel(), locale }
    error.value = ''
    ok.value = ''
    dirty.value = false
    conflict.value = false
  }

  async function save(status?: string, opts?: { silent?: boolean }) {
    saving.value = true
    if (!opts?.silent) {
      error.value = ''
      ok.value = ''
    }
    conflict.value = false
    if (status) model.value.status = status

    const payload = toPayload(
      model.value,
      collectionSlug,
      updatedAt.value || undefined
    )
    const url = documentId.value
      ? colUrl(encodeURIComponent(documentId.value))
      : colUrl()
    const method = documentId.value ? 'PATCH' : 'POST'

    try {
      const doc = resolveApiHandleData<CmsDocumentRow>(await apiRequest<CmsDocumentRow>(url, method, payload))
      applyDoc(doc)
      if (!opts?.silent) {
        const message = doc.has_draft
          ? 'Draft saved. Publish to make it live.'
          : payload.status === 'published'
            ? 'Published.'
            : payload.status === 'scheduled'
              ? 'Scheduled.'
              : 'Draft saved.'
        ok.value = message
        flashToast(message, 'success')
      }
      return doc
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Save failed'
      if (message.toLowerCase().includes('modified by someone else')) {
        conflict.value = true
      }
      if (!opts?.silent) {
        error.value = message
        flashToast(message, 'error')
      }
      return null
    } finally {
      saving.value = false
    }
  }

  async function mutateDoc(endpoint: string, actionLabel: string) {
    if (!documentId.value) return null
    saving.value = true
    error.value = ''
    ok.value = ''
    try {
      const doc = resolveApiHandleData<CmsDocumentRow>(await apiRequest<CmsDocumentRow>(endpoint, 'POST'))
      applyDoc(doc)
      ok.value = actionLabel
      flashToast(actionLabel, 'success')
      return doc
    } catch (e) {
      const message = e instanceof Error ? e.message : `${actionLabel} failed`
      error.value = message
      flashToast(message, 'error')
      return null
    } finally {
      saving.value = false
    }
  }

  async function publish() {
    if (!documentId.value) return save('published')
    await save(undefined, { silent: true })
    return mutateDoc(
      colUrl(`${encodeURIComponent(documentId.value)}/publish`),
      'Published.'
    )
  }

  async function unpublish() {
    return mutateDoc(
      colUrl(`${encodeURIComponent(documentId.value!)}/unpublish`),
      'Unpublished.'
    )
  }

  async function preview() {
    if (!documentId.value && !(await save('draft'))) return null
    return apiRequest<{ token: string; path: string }>(
      colUrl(`${encodeURIComponent(documentId.value!)}/preview-token`),
      'POST'
    ).then(resolveApiHandleData<{ token: string; path: string }>)
  }

  async function remove(hard = false) {
    if (!documentId.value) return false
    saving.value = true
    error.value = ''
    try {
      const qs = hard ? '?hard=1' : ''
      resolveApiHandleData(await apiRequest(
        colUrl(`${encodeURIComponent(documentId.value)}${qs}`),
        'DELETE'
      ))
      flashToast(hard ? 'Deleted permanently.' : 'Moved to trash.', 'success')
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Delete failed'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't delete. Try again."), 'error')
      return false
    } finally {
      saving.value = false
    }
  }

  onBeforeUnmount(() => {
    if (autosaveTimer) clearTimeout(autosaveTimer)
  })

  if (import.meta.client) {
    onMounted(() => {
      const onBeforeUnload = (event: BeforeUnloadEvent) => {
        if (!dirty.value) return
        event.preventDefault()
        event.returnValue = ''
      }
      window.addEventListener('beforeunload', onBeforeUnload)
      onBeforeUnmount(() =>
        window.removeEventListener('beforeunload', onBeforeUnload)
      )
    })
  }

  return {
    config,
    model,
    documentId,
    updatedAt,
    loading,
    saving,
    dirty,
    conflict,
    hasDraft,
    error,
    ok,
    load,
    resetCreate,
    save,
    saveDraft,
    publish,
    unpublish,
    preview,
    remove,
    markDirty,
  }
}
