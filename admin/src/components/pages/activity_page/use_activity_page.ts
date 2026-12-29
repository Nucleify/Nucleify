import type { AdminAction } from '@admin'
import { useHead } from '#imports'
import { computed, onMounted, ref } from 'vue'
import type { ActivityRow } from './types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useActivityPage() {
  useHead({ title: 'Activity' })

  const rows = ref<Record<string, unknown>[]>([])
  const loading = ref(true)
  const error = ref('')
  const activityFilter = ref('all')

  const more = computed((): AdminAction[] => [
    { id: 'refresh', label: 'Refresh', onClick: () => load() },
  ])

  function formatTime(value?: string) {
    if (!value) return '—'
    try {
      return new Date(value).toLocaleString()
    } catch {
      return value
    }
  }

  function setFilter(chip: string) {
    activityFilter.value = chip
    void load()
  }

  async function load() {
    loading.value = true
    error.value = ''
    try {
      const filter = activityFilter.value
      const qs =
        filter && filter !== 'all'
          ? `?filter=${encodeURIComponent(filter)}`
          : ''
      const data =
        (resolveApiHandleData<ActivityRow[]>(await apiRequest<ActivityRow[]>(`/api/admin/activity${qs}`))) ?? []
      rows.value = data.map((row) => ({
        ...row,
        entity_id: row.entity_id || '—',
        created_at: formatTime(row.created_at),
      }))
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load activity'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't load activity. Try refreshing."), 'error')
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    void load()
  })

  return { rows, loading, error, activityFilter, more, setFilter }
}
