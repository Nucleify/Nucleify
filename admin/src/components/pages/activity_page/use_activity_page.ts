import type { AdminAction } from '@admin'
import { adminApiGet, useAdminToast } from '@admin'
import { useHead } from '#imports'
import { computed, onMounted, ref } from 'vue'
import type { ActivityRow } from './types'

export function useActivityPage() {
  useHead({ title: 'Activity' })

  const toast = useAdminToast()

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
        (await adminApiGet<ActivityRow[]>(`/api/admin/activity${qs}`)) ?? []
      rows.value = data.map((row) => ({
        ...row,
        entity_id: row.entity_id || '—',
        created_at: formatTime(row.created_at),
      }))
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load activity'
      toast.error(e, "Couldn't load activity. Try refreshing.")
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    void load()
  })

  return { rows, loading, error, activityFilter, more, setFilter }
}
