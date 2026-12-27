import { useRuntimeConfig } from '#imports'
import { computed, ref, watch } from 'vue'
import { useFilePreview } from '../../../../composables/use_file_preview'
import { useAdminToast } from '../../../../composables/use_toast'
import type {
  Ctx,
  MediaPickerModalEmit,
  MediaPickerModalProps,
  MediaRow,
} from '../types'
import { loadLibrary as loadLibraryUtil } from './load_library'
import { onDrop as onDropUtil } from './on_drop'
import { onFileInput as onFileInputUtil } from './on_file_input'
import { readAsBase64 as readAsBase64Util } from './read_as_base64'
import { thumb as thumbUtil } from './thumb'
import { upload as uploadUtil } from './upload'

export function useMediaPickerModal(
  props: MediaPickerModalProps,
  emit: MediaPickerModalEmit
) {
  const toast = useAdminToast()

  const config = useRuntimeConfig()

  const supabaseUrl = computed(() =>
    String((config.public as { supabaseUrl?: string }).supabaseUrl || '')
  )

  const rows = ref<MediaRow[]>([])

  const query = ref('')

  const tab = ref<'library' | 'upload'>('library')

  const loadError = ref('')

  const uploadError = ref('')

  const uploading = ref(false)

  const { pendingFile, previewUrl, setPending, clearPreview } =
    useFilePreview()

  const alt = ref('')

  const dragOver = ref(false)

  const fileInput = ref<HTMLInputElement | null>(null)

  const filtered = computed(() => {
    const q = query.value.trim().toLowerCase()
    if (!q) return rows.value
    return rows.value.filter(
      (r) =>
        r.filename.toLowerCase().includes(q) ||
        String(r.alt || '')
          .toLowerCase()
          .includes(q)
    )
  })

  const ctx: Ctx = {
    props,
    emit,
    toast,
    config,
    supabaseUrl,
    rows,
    query,
    tab,
    loadError,
    uploadError,
    uploading,
    pendingFile,
    previewUrl,
    setPending,
    clearPreview,
    alt,
    dragOver,
    fileInput,
    filtered,
    thumb,
    readAsBase64,
    onFileInput,
    onDrop,
    loadLibrary,
    upload,
  }

  function thumb(row: MediaRow) {
    return thumbUtil(ctx, row)
  }

  function readAsBase64(file: File) {
    return readAsBase64Util(ctx, file)
  }

  function onFileInput(event: Event) {
    return onFileInputUtil(ctx, event)
  }

  function onDrop(event: DragEvent) {
    return onDropUtil(ctx, event)
  }

  async function loadLibrary() {
    return loadLibraryUtil(ctx)
  }

  async function upload() {
    return uploadUtil(ctx)
  }

  watch(
    () => props.open,
    async (open) => {
      if (!open) {
        clearPreview()
        return
      }
      tab.value = 'library'
      query.value = ''
      uploadError.value = ''
      setPending(null)
      alt.value = ''
      await loadLibrary()
    }
  )

  return {
    rows,
    query,
    tab,
    loadError,
    uploadError,
    uploading,
    pendingFile,
    previewUrl,
    alt,
    dragOver,
    fileInput,
    filtered,
    thumb,
    onFileInput,
    onDrop,
    upload,
  }
}
