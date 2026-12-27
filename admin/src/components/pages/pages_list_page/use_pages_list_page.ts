import type { AdminAction } from '@admin'
import { adminApiGet, adminApiSend, useAdminToast } from '@admin'
import { navigateTo, useHead, useRoute, useRuntimeConfig } from '#imports'
import { computed, onMounted, ref } from 'vue'
import type { PageRow } from './types'

export function usePagesListPage() {
  useHead({ title: 'Pages' })

  const route = useRoute()
  const config = useRuntimeConfig()
  const toast = useAdminToast()
  const lang = computed(() => String(route.params.lang || 'en'))

  const rows = ref<Record<string, unknown>[]>([])
  const hydrated = ref(false)
  const error = ref('')
  const selected = ref<string[]>([])
  const statusFilter = ref('all')

  const primary = computed((): AdminAction[] => [
    {
      id: 'new',
      label: 'Create page',
      onClick: async () => {
        await navigateTo(`/${lang.value}/collections/pages/new`)
      },
    },
  ])

  const more = computed((): AdminAction[] => [
    {
      id: 'refresh',
      label: 'Refresh',
      onClick: () => load(),
    },
    {
      id: 'import',
      label: 'Import JSON…',
      onClick: () => toast.info('Paste JSON into a new page document for now.'),
    },
  ])

  function linkForRow(row: Record<string, unknown>): string {
    return `/${lang.value}/collections/pages/${row.id}`
  }

  async function onStatus(value: string) {
    const prev = statusFilter.value
    statusFilter.value = value
    selected.value = []
    // Trash lives in a separate query; other chips filter the loaded rows client-side.
    if (value === 'trash' || prev === 'trash') await load()
  }

  async function load() {
    error.value = ''
    try {
      const qs = statusFilter.value === 'trash' ? '?status=trash' : ''
      const data =
        (await adminApiGet<PageRow[]>(`/api/admin/collections/pages${qs}`)) ??
        []
      rows.value = data.map((row) => ({
        ...row,
        updated_at: row.updated_at
          ? new Date(row.updated_at).toLocaleString()
          : '—',
      }))
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load pages'
      toast.error(e, "Couldn't load pages. Try refreshing.")
    } finally {
      hydrated.value = true
    }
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
    {
      id: 'restore',
      label: 'Restore',
      onClick: () => bulk('restore'),
    },
  ])

  async function bulk(action: string) {
    if (!selected.value.length) return
    try {
      await adminApiSend('/api/admin/collections/pages/bulk', 'POST', {
        ids: selected.value,
        action,
      })
      selected.value = []
      toast.success(
        action === 'publish'
          ? 'Published selected pages.'
          : action === 'trash'
            ? 'Moved selected pages to trash.'
            : action === 'restore'
              ? 'Restored selected pages.'
              : 'Bulk update done.'
      )
      await load()
    } catch (e) {
      toast.error(e, "Couldn't update selected pages. Try again.")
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
          await navigateTo(`/${lang.value}/collections/pages/${id}`)
        },
      },
      {
        id: 'preview',
        label: 'Preview',
        onClick: async () => {
          const result = await adminApiSend<{ path: string }>(
            `/api/admin/collections/pages/${id}/preview-token`,
            'POST'
          )
          if (result?.path) {
            window.open(
              `${webOrigin}${result.path}`,
              '_blank',
              'noopener,noreferrer'
            )
          }
        },
      },
      {
        id: 'copy-slug',
        label: 'Copy slug',
        onClick: async () => {
          await navigator.clipboard.writeText(slug)
          toast.success('Slug copied.')
        },
      },
      {
        id: 'live',
        label: 'Open live',
        onClick: () => {
          window.open(
            `${webOrigin}/${locale}/${slug}`,
            '_blank',
            'noopener,noreferrer'
          )
        },
      },
      {
        id: 'trash',
        label: row.status === 'trash' ? 'Restore' : 'Trash',
        danger: row.status !== 'trash',
        onClick: async () => {
          await adminApiSend('/api/admin/collections/pages/bulk', 'POST', {
            ids: [id],
            action: row.status === 'trash' ? 'restore' : 'trash',
          })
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
    selected,
    statusFilter,
    primary,
    more,
    linkForRow,
    onStatus,
    bulkActions,
    rowActionsFor,
  }
}
