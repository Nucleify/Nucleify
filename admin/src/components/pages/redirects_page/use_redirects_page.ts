import type { AdminAction } from '@admin'
import { adminApiGet, adminApiSend, useAdminToast } from '@admin'
import { useHead } from '#imports'
import { computed, onMounted, reactive, ref } from 'vue'
import type { RedirectRow } from './types'

export function useRedirectsPage() {
  useHead({ title: 'Redirects' })

  const toast = useAdminToast()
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
        (await adminApiGet<RedirectRow[]>('/api/admin/redirects')) ?? []
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load redirects'
      toast.error(e, "Couldn't load redirects. Try refreshing.")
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
      toast.error(error.value)
      return
    }
    if (!fromPath.startsWith('/')) {
      error.value = 'From path must start with /.'
      toast.error(error.value)
      return
    }
    if (!toPath) {
      error.value = 'Enter the destination path or URL.'
      toast.error(error.value)
      return
    }
    creating.value = true
    try {
      await adminApiSend('/api/admin/redirects', 'POST', {
        from_path: fromPath,
        to_path: toPath,
        status_code: Number(draft.status_code),
        enabled: draft.enabled,
      })
      showCreate.value = false
      draft.from_path = ''
      draft.to_path = ''
      draft.status_code = '301'
      draft.enabled = true
      toast.success('Redirect created.')
      await load()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Create failed'
      toast.error(
        e,
        "Couldn't create redirect. Check the paths and try again."
      )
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
            await adminApiSend(`/api/admin/redirects/${row.id}`, 'DELETE')
            toast.success('Redirect deleted.')
            await load()
          } catch (e) {
            toast.error(e, "Couldn't delete redirect. Try again.")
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
