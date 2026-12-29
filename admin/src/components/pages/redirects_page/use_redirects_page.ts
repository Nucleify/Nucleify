import type { AdminAction } from '@admin'
import { useHead } from '#imports'
import { computed, onMounted, reactive, ref } from 'vue'
import type { RedirectRow } from './types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useRedirectsPage() {
  useHead({ title: 'Redirects' })

  const rows = ref<RedirectRow[]>([])
  const loading = ref(true)
  const creating = ref(false)
  const showCreate = ref(false)
  const error = ref('')

  const draft = reactive({
    from_path: '',
    to_path: '',
    status_code: '301',
    enabled: true,
  })

  const listRows = computed(() =>
    rows.value.map((row) => ({
      ...row,
      enabled_label: row.enabled ? 'yes' : 'no',
    }))
  )

  const primary = computed((): AdminAction[] => [
    {
      id: 'new',
      label: 'New redirect',
      onClick: () => {
        showCreate.value = true
      },
    },
  ])

  const more = computed((): AdminAction[] => [
    { id: 'refresh', label: 'Refresh', onClick: () => load() },
    {
      id: 'export',
      label: 'Export JSON',
      onClick: () => {
        const blob = new Blob([JSON.stringify(rows.value, null, 2)], {
          type: 'application/json',
        })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'redirects.json'
        a.click()
        URL.revokeObjectURL(url)
      },
    },
  ])

  async function load() {
    loading.value = true
    error.value = ''
    try {
      rows.value =
        (resolveApiHandleData<RedirectRow[]>(await apiRequest<RedirectRow[]>('/api/admin/redirects'))) ?? []
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load redirects'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't load redirects. Try refreshing."), 'error')
    } finally {
      loading.value = false
    }
  }

  async function onCreate() {
    error.value = ''
    const fromPath = draft.from_path.trim()
    const toPath = draft.to_path.trim()
    if (!fromPath) {
      error.value = 'Enter the path to redirect from.'
      flashToast(error.value, 'error')
      return
    }
    if (!fromPath.startsWith('/')) {
      error.value = 'From path must start with /.'
      flashToast(error.value, 'error')
      return
    }
    if (!toPath) {
      error.value = 'Enter the destination path or URL.'
      flashToast(error.value, 'error')
      return
    }
    creating.value = true
    try {
      resolveApiHandleData(await apiRequest('/api/admin/redirects', 'POST', {
        from_path: fromPath,
        to_path: toPath,
        status_code: Number(draft.status_code),
        enabled: draft.enabled,
      }))
      showCreate.value = false
      draft.from_path = ''
      draft.to_path = ''
      draft.status_code = '301'
      draft.enabled = true
      flashToast('Redirect created.', 'success')
      await load()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Create failed'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't create redirect. Check the paths and try again."), 'error')
    } finally {
      creating.value = false
    }
  }

  function rowActions(row: Record<string, unknown>): AdminAction[] {
    return [
      {
        id: 'delete',
        label: 'Delete',
        danger: true,
        onClick: async () => {
          try {
            resolveApiHandleData(await apiRequest(`/api/admin/redirects/${row.id}`, 'DELETE'))
            flashToast('Redirect deleted.', 'success')
            await load()
          } catch (e) {
            flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't delete redirect. Try again."), 'error')
          }
        },
      },
    ]
  }

  onMounted(() => {
    void load()
  })

  return {
    rows,
    loading,
    creating,
    showCreate,
    error,
    draft,
    listRows,
    primary,
    more,
    onCreate,
    rowActions,
  }
}
