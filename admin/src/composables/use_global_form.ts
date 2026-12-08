import type { FieldConfig, GlobalConfig } from '@shared_modules'
import {
  defaultFooterGlobalData,
  getGlobalConfig,
  normalizeFooterGlobalData,
} from '@shared_modules'

import { adminApiGet, adminApiSend } from '@admin'

import { useToast } from './use_toast'

export type GlobalDocumentRow = {
  id: string | null
  global_slug: string
  locale: string
  status: string
  data: Record<string, unknown>
}

function fieldDefaults(fields?: FieldConfig[]): Record<string, unknown> {
  const defaults: Record<string, unknown> = {}
  for (const f of fields ?? []) {
    if ('name' in f && f.name && 'defaultValue' in f && f.defaultValue !== undefined) {
      defaults[f.name] = structuredClone(f.defaultValue)
    }
  }
  return defaults
}

function mergeDefaults(
  data: Record<string, unknown>,
  defaults: Record<string, unknown>
): Record<string, unknown> {
  const merged = { ...defaults, ...data }
  for (const [key, val] of Object.entries(defaults)) {
    const cur = data[key]
    if (
      cur === undefined ||
      cur === null ||
      cur === '' ||
      (Array.isArray(cur) && cur.length === 0 && Array.isArray(val))
    ) {
      merged[key] = structuredClone(val)
    }
  }
  return merged
}

export function useGlobalForm(globalSlug: MaybeRefOrGetter<string>) {
  const toast = useToast()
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
      const doc = await adminApiGet<GlobalDocumentRow>(endpoint(nextLocale))
      documentId.value = doc.id
      status.value = doc.status || 'draft'
      const raw = { ...(doc.data ?? {}) }
      model.value =
        slug.value === 'footer'
          ? normalizeFooterGlobalData(raw, nextLocale)
          : mergeDefaults(raw, fieldDefaults(config.value?.fields))
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load global'
      toast.error(e, "Couldn't load this global. Try refreshing.")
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
      const doc = await adminApiSend<GlobalDocumentRow>(endpoint(), 'PATCH', {
        locale: locale.value,
        status: status.value,
        data: model.value,
      })
      documentId.value = doc.id
      status.value = doc.status
      model.value = { ...(doc.data ?? {}) }
      ok.value = status.value === 'published' ? 'Published.' : 'Draft saved.'
      toast.success(ok.value)
      return doc
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Save failed'
      toast.error(e, "Couldn't save. Check the fields and try again.")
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
