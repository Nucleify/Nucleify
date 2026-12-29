import type { AdminAction } from '@admin'
import { useHead } from '#imports'
import { computed, onMounted, ref } from 'vue'
import type { MenuItem } from './types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useMenusPage() {
  useHead({ title: 'Menus' })

  const dialogOpen = ref(false)
  const slug = ref('')
  const label = ref('')
  const locale = ref('en')
  const editingSlug = ref<string | null>(null)
  const menuItems = ref<MenuItem[]>([])
  const rows = ref<Record<string, unknown>[]>([])
  const error = ref('')
  const loading = ref(true)
  const saving = ref(false)

  const dialogTitle = computed(() =>
    editingSlug.value ? `Edit menu · ${editingSlug.value}` : 'New menu'
  )

  const primary = computed((): AdminAction[] => [
    {
      id: 'new',
      label: 'Create menu',
      onClick: () => openCreate(),
    },
  ])

  const more = computed((): AdminAction[] => [
    { id: 'refresh', label: 'Refresh', onClick: () => load() },
  ])

  function resetDraft() {
    slug.value = ''
    label.value = ''
    locale.value = 'en'
    menuItems.value = []
    editingSlug.value = null
    error.value = ''
  }

  function openCreate() {
    resetDraft()
    dialogOpen.value = true
  }

  function openEdit(row: Record<string, unknown>) {
    slug.value = String(row.slug || '')
    label.value = String(row.label || '')
    locale.value = String(row.locale || 'en')
    editingSlug.value = slug.value
    menuItems.value = Array.isArray(row.items)
      ? (structuredClone(row.items) as MenuItem[])
      : []
    error.value = ''
    dialogOpen.value = true
  }

  function closeDialog() {
    dialogOpen.value = false
  }

  function duplicateDraft() {
    slug.value = `${slug.value}-copy`
    label.value = `${label.value} copy`.trim()
    editingSlug.value = null
    flashToast('Slug unlocked — save to create a copy.', 'info')
  }

  function onItems(value: unknown) {
    menuItems.value = Array.isArray(value) ? (value as MenuItem[]) : []
  }

  function addItem() {
    menuItems.value = [...menuItems.value, { label: 'New item', href: '/' }]
  }

  function moveItem(index: number, delta: number) {
    const next = index + delta
    if (next < 0 || next >= menuItems.value.length) return
    const copy = [...menuItems.value]
    const [row] = copy.splice(index, 1)
    if (!row) return
    copy.splice(next, 0, row)
    menuItems.value = copy
  }

  function moveChild(parentIndex: number, childIndex: number, delta: number) {
    const parent = menuItems.value[parentIndex]
    if (!parent?.children) return
    const next = childIndex + delta
    if (next < 0 || next >= parent.children.length) return
    const copy = [...parent.children]
    const [row] = copy.splice(childIndex, 1)
    if (!row) return
    copy.splice(next, 0, row)
    parent.children = copy
  }

  function itemActions(index: number): AdminAction[] {
    return [
      {
        id: 'child',
        label: 'Add child',
        onClick: () => {
          const item = menuItems.value[index]
          if (!item) return
          item.children = [
            ...(item.children || []),
            { label: 'Child', href: '/' },
          ]
        },
      },
      {
        id: 'dup',
        label: 'Duplicate',
        onClick: () => {
          const item = menuItems.value[index]
          if (!item) return
          menuItems.value.splice(index + 1, 0, structuredClone(item))
        },
      },
      {
        id: 'del',
        label: 'Delete',
        danger: true,
        onClick: () => {
          menuItems.value.splice(index, 1)
        },
      },
    ]
  }

  function childActions(index: number, cIndex: number): AdminAction[] {
    return [
      {
        id: 'del',
        label: 'Delete child',
        danger: true,
        onClick: () => {
          menuItems.value[index]?.children?.splice(cIndex, 1)
        },
      },
    ]
  }

  function countItems(items: unknown): number {
    if (!Array.isArray(items)) return 0
    return items.reduce((sum, item) => {
      const children = (item as MenuItem)?.children
      return sum + 1 + (Array.isArray(children) ? children.length : 0)
    }, 0)
  }

  async function load() {
    loading.value = true
    error.value = ''
    try {
      const data =
        (resolveApiHandleData<Record<string, unknown>[]>(await apiRequest<Record<string, unknown>[]>('/api/admin/menus'))) ??
        []
      rows.value = data.map((row) => ({
        ...row,
        items_count: countItems(row.items),
        updated_at: row.updated_at
          ? new Date(String(row.updated_at)).toLocaleString()
          : '—',
      }))
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load menus'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't load menus. Try refreshing."), 'error')
    } finally {
      loading.value = false
    }
  }

  async function save() {
    error.value = ''
    if (!slug.value.trim()) {
      error.value = 'Enter a menu slug.'
      flashToast(error.value, 'error')
      return
    }
    saving.value = true
    try {
      resolveApiHandleData(await apiRequest('/api/admin/menus', 'POST', {
        slug: slug.value,
        label: label.value,
        locale: locale.value,
        items: menuItems.value,
      }))
      flashToast(editingSlug.value ? 'Menu updated.' : 'Menu created.', 'success')
      dialogOpen.value = false
      await load()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Save failed'
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't save menu. Check the fields and try again."), 'error')
    } finally {
      saving.value = false
    }
  }

  function rowActions(row: Record<string, unknown>): AdminAction[] {
    return [
      {
        id: 'edit',
        label: 'Edit',
        onClick: () => openEdit(row),
      },
    ]
  }

  onMounted(() => {
    void load()
  })

  return {
    dialogOpen,
    slug,
    label,
    locale,
    editingSlug,
    menuItems,
    rows,
    error,
    loading,
    saving,
    dialogTitle,
    primary,
    more,
    closeDialog,
    duplicateDraft,
    onItems,
    addItem,
    moveItem,
    moveChild,
    itemActions,
    childActions,
    save,
    rowActions,
  }
}
