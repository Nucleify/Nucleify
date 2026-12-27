import type { AdminAction } from '@admin'
import { useAdminToast, useGlobalForm } from '@admin'
import { defaultFooterGlobalData } from '@shared_modules'
import { useHead, useRoute } from '#imports'
import { computed, ref, watch } from 'vue'

export function useGlobalEditPage() {
  const route = useRoute()
  const toast = useAdminToast()
  const slug = computed(() => String(route.params.slug || ''))
  const isFooter = computed(() => slug.value === 'footer')

  const {
    config,
    model,
    locale,
    status,
    loading,
    saving,
    error,
    load,
    save,
  } = useGlobalForm(slug)

  const fields = computed(() => config.value?.fields ?? [])
  const title = computed(() => config.value?.label || slug.value)
  const publishedSnapshot = ref<Record<string, unknown> | null>(null)
  const showEditor = computed(
    () => Boolean(config.value) && (isFooter.value || fields.value.length > 0)
  )

  const crumbs = computed(() => [{ label: 'Globals' }, { label: title.value }])

  const moreActions = computed((): AdminAction[] => [
    {
      id: 'reset',
      label: 'Reset to defaults',
      onClick: () => {
        if (isFooter.value) {
          model.value = defaultFooterGlobalData(locale.value || 'en')
          toast.info(
            'Restored home / investor / company footer packs — save to persist.'
          )
          return
        }
        const next: Record<string, unknown> = {}
        for (const field of fields.value) {
          if (
            'name' in field &&
            field.name &&
            'defaultValue' in field &&
            field.defaultValue !== undefined
          ) {
            next[field.name] = structuredClone(field.defaultValue)
          }
        }
        model.value = next
        toast.info(
          Object.keys(next).length
            ? 'Restored field defaults — save to persist.'
            : 'Cleared local draft fields — save to persist.'
        )
      },
    },
    {
      id: 'diff',
      label: 'Diff vs published',
      onClick: () => {
        const current = JSON.stringify(model.value, null, 2)
        const published = JSON.stringify(
          publishedSnapshot.value || {},
          null,
          2
        )
        toast.info(
          current === published
            ? 'No diff vs last loaded published snapshot.'
            : 'Draft differs from last loaded snapshot (check JSON export).'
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
        a.download = `${slug.value}.json`
        a.click()
        URL.revokeObjectURL(url)
      },
    },
    {
      id: 'reload',
      label: 'Reload',
      onClick: () => load(locale.value),
    },
  ])

  async function onSave(next: string) {
    const doc = await save(next)
    if (doc && next === 'published') {
      publishedSnapshot.value = structuredClone(model.value)
    }
  }

  function onPreviewImpact() {
    toast.info(
      'Globals apply site-wide after publish — open the public site to verify.'
    )
  }

  useHead({ title: () => title.value })

  watch(loading, (busy, wasBusy) => {
    if (busy || !wasBusy) return
    if (status.value === 'published') {
      publishedSnapshot.value = structuredClone(model.value)
    }
  })

  return {
    slug,
    isFooter,
    config,
    model,
    locale,
    status,
    loading,
    saving,
    error,
    fields,
    title,
    showEditor,
    crumbs,
    moreActions,
    onSave,
    onPreviewImpact,
  }
}
