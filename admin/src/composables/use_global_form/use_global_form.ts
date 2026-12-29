import {
  apiRequest,
  defaultFooterGlobalData,
  flashToast,
  getGlobalConfig,
  normalizeFooterGlobalData,
  resolveApiHandleData,
  type GlobalConfig,
} from '@shared_modules'

import { fieldDefaults } from './field_defaults'
import { mergeDefaults } from './merge_defaults'
import type { GlobalDocumentRow } from './types'

export function useGlobalForm(globalSlug: MaybeRefOrGetter<string>) {
  const slug = computed(() => toValue(globalSlug))
  const config = computed<GlobalConfig | undefined>(() =>
    getGlobalConfig(slug.value)
  )
  const model = ref<Record<string, unknown>>({})
  const locale = ref('en')
  const status = ref('draft')
  const documentId = ref<string | null>(null)
  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')
  const ok = ref('')

  const endpoint = (loc?: string) =>
    `/api/admin/globals/${encodeURIComponent(slug.value)}${loc ? `?locale=${encodeURIComponent(loc)}` : ''}`

  function seedDefaults(loc: string) {
    if (slug.value === 'footer') {
      model.value = defaultFooterGlobalData(loc)
      return
    }
    model.value = fieldDefaults(config.value?.fields)
  }

  async function load(nextLocale = locale.value) {
    if (!slug.value) return
    loading.value = true
    error.value = ''
    ok.value = ''
    locale.value = nextLocale
    // Paint real form chrome immediately so layout does not jump when data arrives.
    seedDefaults(nextLocale)
    try {
      const doc = resolveApiHandleData<GlobalDocumentRow>(await apiRequest<GlobalDocumentRow>(endpoint(nextLocale)))
      documentId.value = doc.id
      status.value = doc.status || 'draft'
      const raw = { ...(doc.data ?? {}) }
      model.value =
        slug.value === 'footer'
          ? normalizeFooterGlobalData(raw, nextLocale)
          : mergeDefaults(raw, fieldDefaults(config.value?.fields))
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load global'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't load this global. Try refreshing."), 'error')
    } finally {
      loading.value = false
    }
  }

  async function save(nextStatus?: string) {
    if (!slug.value) return null
    saving.value = true
    error.value = ''
    ok.value = ''
    if (nextStatus) status.value = nextStatus
    try {
      const doc = resolveApiHandleData<GlobalDocumentRow>(await apiRequest<GlobalDocumentRow>(endpoint(), 'PATCH', {
        locale: locale.value,
        status: status.value,
        data: model.value,
      }))
      documentId.value = doc.id
      status.value = doc.status
      model.value = { ...(doc.data ?? {}) }
      ok.value = status.value === 'published' ? 'Published.' : 'Draft saved.'
      flashToast(ok.value, 'success')
      return doc
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Save failed'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't save. Check the fields and try again."), 'error')
      return null
    } finally {
      saving.value = false
    }
  }

  watch(
    slug,
    (next) => {
      if (!next) return
      // Eager defaults so first paint matches loaded form size (header/footer).
      seedDefaults(locale.value)
      void load('en')
    },
    { immediate: true }
  )

  return {
    config,
    model,
    locale,
    status,
    documentId,
    loading,
    saving,
    error,
    ok,
    load,
    save,
  }
}
