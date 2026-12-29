import type { AdminAction } from '@admin'
import { useHead } from '#imports'
import { computed, onMounted, ref } from 'vue'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useCommentsPage() {
  useHead({ title: 'Comments' })

  const rows = ref<Record<string, unknown>[]>([])
  const loading = ref(true)
  const error = ref('')
  const status = ref('pending')

  const primary = computed((): AdminAction[] => [
    {
      id: 'approve-all',
      label: 'Approve visible',
      disabled: !rows.value.length,
      onClick: async () => {
        try {
          for (const row of rows.value) {
            await setStatusRow(String(row.id), 'approved')
          }
          flashToast('Approved visible comments.', 'success')
        } catch (e) {
          flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't approve comments. Try again."), 'error')
        }
      },
    },
  ])

  const more = computed((): AdminAction[] => [
    { id: 'refresh', label: 'Refresh', onClick: () => load() },
    {
      id: 'spam-all',
      label: 'Mark visible as spam',
      danger: true,
      onClick: async () => {
        try {
          for (const row of rows.value) {
            await setStatusRow(String(row.id), 'spam')
          }
          flashToast('Marked visible comments as spam.', 'success')
        } catch (e) {
          flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't update comments. Try again."), 'error')
        }
      },
    },
  ])

  function setStatus(value: string) {
    status.value = value
    void load()
  }

  async function load() {
    loading.value = true
    error.value = ''
    try {
      const qs =
        status.value === 'all'
          ? ''
          : `?status=${encodeURIComponent(status.value)}`
      const data =
        (resolveApiHandleData<Record<string, unknown>[]>(await apiRequest<Record<string, unknown>[]>(
          `/api/admin/comments${qs}`
        ))) ?? []
      rows.value = data.map((row) => ({
        ...row,
        body: String(row.body || '').slice(0, 100),
        created_at: row.created_at
          ? new Date(String(row.created_at)).toLocaleString()
          : '—',
      }))
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load comments'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't load comments. Try refreshing."), 'error')
    } finally {
      loading.value = false
    }
  }

  async function setStatusRow(id: string, next: string) {
    resolveApiHandleData(await apiRequest(`/api/admin/comments/${id}`, 'PATCH', { status: next }))
  }

  function rowActions(row: Record<string, unknown>): AdminAction[] {
    const id = String(row.id)
    return [
      {
        id: 'approve',
        label: 'Approve',
        onClick: async () => {
          try {
            await setStatusRow(id, 'approved')
            flashToast('Comment approved.', 'success')
            await load()
          } catch (e) {
            flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't approve comment. Try again."), 'error')
          }
        },
      },
      {
        id: 'spam',
        label: 'Spam',
        danger: true,
        onClick: async () => {
          try {
            await setStatusRow(id, 'spam')
            flashToast('Marked as spam.', 'success')
            await load()
          } catch (e) {
            flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't update comment. Try again."), 'error')
          }
        },
      },
      {
        id: 'archive',
        label: 'Archive',
        onClick: async () => {
          try {
            await setStatusRow(id, 'archived')
            flashToast('Comment archived.', 'success')
            await load()
          } catch (e) {
            flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't archive comment. Try again."), 'error')
          }
        },
      },
    ]
  }

  onMounted(() => {
    void load()
  })

  return { rows, loading, error, status, primary, more, setStatus, rowActions }
}
