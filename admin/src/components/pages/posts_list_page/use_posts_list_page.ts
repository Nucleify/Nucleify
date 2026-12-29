import type { AdminAction } from '@admin'
import { navigateTo, useHead, useRoute, useRuntimeConfig } from '#imports'
import { computed, onMounted, ref } from 'vue'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function usePostsListPage() {
  useHead({ title: 'Posts' })

  const route = useRoute()
  const config = useRuntimeConfig()
  const lang = computed(() => String(route.params.lang || 'en'))

  const rows = ref<Record<string, unknown>[]>([])
  const hydrated = ref(false)
  const error = ref('')
  const query = ref('')
  const selected = ref<string[]>([])
  const statusFilter = ref('all')

  const primary = computed((): AdminAction[] => [
    {
      id: 'new',
      label: 'Create post',
      onClick: async () => {
        await navigateTo(`/${lang.value}/collections/posts/new`)
      },
    },
  ])

  const more = computed((): AdminAction[] => [
    { id: 'refresh', label: 'Refresh', onClick: () => load() },
    {
      id: 'import',
      label: 'Import JSON…',
      onClick: () => flashToast('Create a draft and paste JSON in Advanced.', 'info'),
    },
  ])

  function linkForRow(row: Record<string, unknown>): string {
    return `/${lang.value}/collections/posts/${row.id}`
  }

  async function onStatus(value: string) {
    const prev = statusFilter.value
    statusFilter.value = value
    selected.value = []
    if (value === 'trash' || prev === 'trash') await load()
  }

  async function load() {
    error.value = ''
    try {
      if (query.value.trim()) {
        const data =
          (resolveApiHandleData<Record<string, unknown>[]>(await apiRequest<Record<string, unknown>[]>(
            `/api/admin/search?q=${encodeURIComponent(query.value.trim())}`
          ))) ?? []
        rows.value = data
          .filter((row) => row.collection_slug === 'posts')
          .map((row) => ({
            ...row,
            updated_at: row.updated_at
              ? new Date(String(row.updated_at)).toLocaleString()
              : '—',
          }))
      } else {
        const qs = statusFilter.value === 'trash' ? '?status=trash' : ''
        const data =
          (resolveApiHandleData<Record<string, unknown>[]>(await apiRequest<Record<string, unknown>[]>(
            `/api/admin/collections/posts${qs}`
          ))) ?? []
        rows.value = data.map((row) => ({
          ...row,
          updated_at: row.updated_at
            ? new Date(String(row.updated_at)).toLocaleString()
            : '—',
        }))
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load posts'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't load posts. Try refreshing."), 'error')
    } finally {
      hydrated.value = true
    }
  }

  let searchTimer: ReturnType<typeof setTimeout> | null = null
  function onSearch(value: string) {
    query.value = value
    if (searchTimer) clearTimeout(searchTimer)
    searchTimer = setTimeout(() => void load(), 300)
  }

  const bulkActions = computed((): AdminAction[] => [
    {
      id: 'publish',
      label: 'Publish',
      onClick: () => bulk('publish'),
    },
    {
      id: 'trash',
      label: 'Trash',
      danger: true,
      onClick: () => bulk('trash'),
    },
  ])

  async function bulk(action: 'publish' | 'trash') {
    if (!selected.value.length) return
    try {
      resolveApiHandleData(await apiRequest('/api/admin/collections/posts/bulk', 'POST', {
        ids: selected.value,
        action,
      }))
      selected.value = []
      flashToast(action === 'publish'
          ? 'Published selected posts.'
          : 'Moved selected posts to trash.', 'success')
      await load()
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't update selected posts. Try again."), 'error')
    }
  }

  function rowActionsFor(row: Record<string, unknown>): AdminAction[] {
    const id = String(row.id)
    const slug = String(row.slug || '')
    const locale = String(row.locale || 'en')
    const webOrigin =
      String(
        (config.public as { webOrigin?: string }).webOrigin || ''
      ).replace(/\/$/, '') || 'http://localhost:3000'
    return [
      {
        id: 'edit',
        label: 'Edit',
        onClick: async () => {
          await navigateTo(`/${lang.value}/collections/posts/${id}`)
        },
      },
      {
        id: 'copy',
        label: 'Copy slug',
        onClick: async () => {
          await navigator.clipboard.writeText(slug)
          flashToast('Slug copied.', 'success')
        },
      },
      {
        id: 'live',
        label: 'Open live',
        onClick: () => {
          window.open(
            `${webOrigin}/${locale}/blog/${slug}`,
            '_blank',
            'noopener,noreferrer'
          )
        },
      },
      {
        id: 'trash',
        label: 'Trash',
        danger: true,
        onClick: async () => {
          resolveApiHandleData(await apiRequest('/api/admin/collections/posts/bulk', 'POST', {
            ids: [id],
            action: 'trash',
          }))
          await load()
        },
      },
    ]
  }

  onMounted(() => {
    void load()
  })

  return {
    lang,
    rows,
    hydrated,
    error,
    query,
    selected,
    statusFilter,
    primary,
    more,
    linkForRow,
    onStatus,
    onSearch,
    bulkActions,
    rowActionsFor,
  }
}
