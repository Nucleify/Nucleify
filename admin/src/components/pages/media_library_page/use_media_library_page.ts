import type { AdminAction } from '@admin'
import { adminApiGet, adminApiSend, useAdminToast } from '@admin'
import { useHead } from '#imports'
import { computed, onMounted, ref } from 'vue'
import { useFilePreview } from '../../../composables/use_file_preview'
import { formatFileSize } from '../../../utils/format_file_size'
import type { MediaRow } from './types'

export function useMediaLibraryPage() {
  useHead({ title: 'Media' })

  const toast = useAdminToast()
  const rows = ref<Record<string, unknown>[]>([])
  const loading = ref(true)
  const uploading = ref(false)
  const dragOver = ref(false)
  const error = ref('')
  const alt = ref('')
  const folder = ref('')
  const showUploadDialog = ref(false)
  const { pendingFile, previewUrl, setPending, clearPreview } =
    useFilePreview()
  const fileInput = ref<HTMLInputElement | null>(null)
  const view = ref<'grid' | 'list'>('grid')
  const selected = ref<string[]>([])
  const showTrash = ref(false)
  const activeFolder = ref('All')
  const detail = ref<Record<string, unknown> | null>(null)

  const folders = computed(() => {
    const set = new Set<string>(['All'])
    for (const row of rows.value) {
      set.add(String(row.folder || 'uncategorized'))
    }
    return [...set]
  })

  const visibleRows = computed(() => {
    let list = rows.value
    if (!showTrash.value) {
      list = list.filter((r) => !r.deleted_at)
    } else {
      list = list.filter((r) => r.deleted_at)
    }
    if (activeFolder.value !== 'All') {
      const folderName =
        activeFolder.value === 'uncategorized' ? '' : activeFolder.value
      list = list.filter(
        (r) =>
          String(r.folder || '') === folderName ||
          (activeFolder.value === 'uncategorized' && !r.folder)
      )
    }
    return list
  })

  const primary = computed((): AdminAction[] => [
    {
      id: 'upload',
      label: 'Upload media',
      onClick: () => {
        showUploadDialog.value = true
      },
    },
  ])

  function closeUploadDialog() {
    showUploadDialog.value = false
    if (uploading.value) return
    setPending(null)
    clearPreview()
    alt.value = ''
    if (fileInput.value) fileInput.value.value = ''
  }

  const more = computed((): AdminAction[] => [
    {
      id: 'trash-view',
      label: showTrash.value ? 'Hide trash' : 'View trash',
      onClick: () => {
        showTrash.value = !showTrash.value
      },
    },
    {
      id: 'select-all',
      label: 'Select all',
      onClick: () => {
        selected.value = visibleRows.value.map((r) => String(r.id))
      },
    },
    {
      id: 'refresh',
      label: 'Refresh',
      onClick: () => load(),
    },
  ])

  const bulkActions = computed((): AdminAction[] => [
    {
      id: 'trash',
      label: 'Bulk trash',
      danger: true,
      onClick: () => bulkTrash(),
    },
  ])

  function thumb(row: Record<string, unknown>) {
    return (
      String(row.public_url || '') ||
      (row.storage_path
        ? `/storage/v1/object/public/cms-media/${row.storage_path}`
        : '')
    )
  }

  function onFileInput(event: Event) {
    const input = event.target as HTMLInputElement
    setPending(input.files?.[0] ?? null)
  }

  function onDrop(event: DragEvent) {
    dragOver.value = false
    setPending(event.dataTransfer?.files?.[0] ?? null)
  }

  function readAsBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsDataURL(file)
    })
  }

  async function load() {
    loading.value = true
    error.value = ''
    try {
      const data = (await adminApiGet<MediaRow[]>('/api/admin/media')) ?? []
      rows.value = data.map((row) => ({
        ...row,
        size: formatFileSize(row.size),
        folder: row.folder || '',
      }))
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load media'
      toast.error(e, "Couldn't load media. Try refreshing.")
    } finally {
      loading.value = false
    }
  }

  async function upload() {
    if (!pendingFile.value) {
      toast.error('Choose a file to upload.')
      return
    }
    uploading.value = true
    error.value = ''
    try {
      const contentBase64 = await readAsBase64(pendingFile.value)
      await adminApiSend('/api/admin/media', 'POST', {
        filename: pendingFile.value.name,
        mime: pendingFile.value.type || 'application/octet-stream',
        size: pendingFile.value.size,
        alt: alt.value,
        folder: folder.value || undefined,
        contentBase64,
      })
      toast.success('Uploaded.')
      setPending(null)
      clearPreview()
      alt.value = ''
      if (fileInput.value) fileInput.value.value = ''
      showUploadDialog.value = false
      await load()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Upload failed'
      toast.error(e, "Couldn't upload. Check the file and try again.")
    } finally {
      uploading.value = false
    }
  }

  function toggleSelect(id: string) {
    if (selected.value.includes(id)) {
      selected.value = selected.value.filter((x) => x !== id)
    } else {
      selected.value = [...selected.value, id]
    }
  }

  async function bulkTrash() {
    try {
      for (const id of selected.value) {
        await adminApiSend(`/api/admin/media/${id}`, 'DELETE')
      }
      selected.value = []
      toast.success('Moved to trash.')
      await load()
    } catch (e) {
      toast.error(e, "Couldn't trash media. Try again.")
    }
  }

  async function copyUrl(row: Record<string, unknown>) {
    const url = thumb(row)
    await navigator.clipboard.writeText(url)
    toast.success('URL copied.')
  }

  async function copyId(id: string) {
    await navigator.clipboard.writeText(id)
    toast.success('ID copied.')
  }

  async function patchDetail(key: string, value: string) {
    if (!detail.value) return
    detail.value = { ...detail.value, [key]: value }
    try {
      await adminApiSend(`/api/admin/media/${detail.value.id}`, 'PATCH', {
        [key]: value,
      })
      toast.success('Media updated.')
      await load()
    } catch (e) {
      toast.error(e, "Couldn't update media. Try again.")
    }
  }

  function rowActions(row: Record<string, unknown>): AdminAction[] {
    const id = String(row.id)
    return [
      {
        id: 'edit',
        label: 'Edit meta',
        onClick: () => {
          detail.value = { ...row }
        },
      },
      {
        id: 'url',
        label: 'Copy URL',
        onClick: () => copyUrl(row),
      },
      {
        id: 'id',
        label: 'Copy ID',
        onClick: () => copyId(id),
      },
      {
        id: 'trash',
        label: 'Trash',
        danger: true,
        onClick: async () => {
          try {
            await adminApiSend(`/api/admin/media/${id}`, 'DELETE')
            toast.success('Moved to trash.')
            await load()
          } catch (e) {
            toast.error(e, "Couldn't trash media. Try again.")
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
    uploading,
    dragOver,
    error,
    alt,
    folder,
    showUploadDialog,
    pendingFile,
    previewUrl,
    fileInput,
    view,
    selected,
    showTrash,
    activeFolder,
    detail,
    folders,
    visibleRows,
    primary,
    more,
    bulkActions,
    closeUploadDialog,
    thumb,
    onFileInput,
    onDrop,
    upload,
    toggleSelect,
    copyUrl,
    copyId,
    patchDetail,
    rowActions,
  }
}
