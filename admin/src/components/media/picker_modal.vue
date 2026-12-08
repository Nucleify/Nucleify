<template>
  <nui-dialog
    v-if="open"
    visible
    header="Choose media"
    width="42rem"
    dismissable-mask
    @hide="emit('close')"
  >
    <div class="admin-media-picker__tabs" role="tablist">
      <button
        type="button"
        class="admin-media-picker__tab"
        role="tab"
        :aria-selected="tab === 'library'"
        :class="{ 'is-active': tab === 'library' }"
        @click="tab = 'library'"
      >
        Media
      </button>
      <button
        type="button"
        class="admin-media-picker__tab"
        role="tab"
        :aria-selected="tab === 'upload'"
        :class="{ 'is-active': tab === 'upload' }"
        @click="tab = 'upload'"
      >
        Upload
      </button>
    </div>

    <template v-if="tab === 'library'">
      <FieldText
        :model-value="query"
        label="Search"
        placeholder="Filename or alt"
        @update:model-value="query = $event"
      />
      <p v-if="loadError" class="admin-form__error">{{ loadError }}</p>
      <p v-else-if="!filtered.length" class="admin-muted" style="margin: 0.75rem 0 0">
        No media yet. Switch to Upload to add a file.
      </p>
      <div v-else class="admin-media-grid" style="margin-top: 0.75rem">
        <button
          v-for="row in filtered"
          :key="row.id"
          type="button"
          class="admin-media-card"
          :class="{ 'is-selected': row.id === modelValue }"
          @click="emit('select', row.id)"
        >
          <div class="admin-media-card__thumb">
            <img
              v-if="row.mime?.startsWith('image/') && thumb(row)"
              :src="thumb(row)"
              :alt="row.alt || row.filename"
            />
            <span v-else>{{ row.mime || 'file' }}</span>
          </div>
          <p class="admin-media-card__name">{{ row.filename }}</p>
        </button>
      </div>
    </template>

    <div v-else class="admin-media-picker__upload">
      <label
        class="admin-media-picker__dropzone"
        :class="{
          'is-dragover': dragOver,
          'has-preview': Boolean(previewUrl),
        }"
        @dragover.prevent="dragOver = true"
        @dragleave.prevent="dragOver = false"
        @drop.prevent="onDrop"
      >
        <input
          ref="fileInput"
          type="file"
          accept="image/*,.png,.jpg,.jpeg,.webp,.gif,.svg"
          class="admin-media-picker__file"
          @change="onFileInput"
        />
        <img
          v-if="previewUrl"
          :src="previewUrl"
          :alt="pendingFile?.name || 'Preview'"
          class="admin-media-picker__preview"
        />
        <span v-else-if="pendingFile" class="admin-media-picker__filename">
          {{ pendingFile.name }}
        </span>
        <span v-else>Drop an image here, or click to browse</span>
      </label>
      <p
        v-if="pendingFile && previewUrl"
        class="admin-muted admin-media-picker__filename-note"
      >
        {{ pendingFile.name }}
      </p>
      <FieldText
        :model-value="alt"
        label="Alt text"
        placeholder="Optional"
        @update:model-value="alt = $event"
      />
      <p v-if="uploadError" class="admin-form__error">{{ uploadError }}</p>
    </div>

    <div slot="footer" class="admin-actions">
      <nui-button
        type="button"
        variant="outlined"
        label="Close"
        @click="emit('close')"
      />
      <nui-button
        v-if="tab === 'upload'"
        type="button"
        variant="filled"
        :label="uploading ? 'Uploading…' : 'Upload & select'"
        :disabled.prop="uploading || !pendingFile"
        @click="upload"
      />
    </div>
  </nui-dialog>
</template>

<script setup lang="ts">
import { adminApiGet, adminApiSend } from '../../composables/use_api'
import { useFilePreview } from '../../composables/use_file_preview'
import { useAdminToast } from '../../composables/use_toast'
import { mediaPublicUrl } from '../../utils/media_url'

type MediaRow = {
  id: string
  filename: string
  alt?: string
  mime?: string
  storage_path?: string
  public_url?: string
}

const props = defineProps<{
  open: boolean
  modelValue?: string
}>()

const emit = defineEmits<{
  close: []
  select: [id: string]
}>()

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
const { pendingFile, previewUrl, setPending, clearPreview } = useFilePreview()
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

function thumb(row: MediaRow) {
  return mediaPublicUrl(row, supabaseUrl.value)
}

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

function onFileInput(event: Event) {
  const input = event.target as HTMLInputElement
  uploadError.value = ''
  setPending(input.files?.[0] ?? null)
}

function onDrop(event: DragEvent) {
  dragOver.value = false
  const file = event.dataTransfer?.files?.[0] ?? null
  if (!file) return
  uploadError.value = ''
  setPending(file)
}

async function loadLibrary() {
  loadError.value = ''
  try {
    rows.value = (await adminApiGet<MediaRow[]>('/api/admin/media')) ?? []
  } catch (e) {
    rows.value = []
    loadError.value =
      e instanceof Error ? e.message : 'Failed to load media'
    toast.error(e, "Couldn't load media. Try refreshing.")
  }
}

async function upload() {
  if (!pendingFile.value) {
    toast.error('Choose a file to upload.')
    return
  }
  uploading.value = true
  uploadError.value = ''
  try {
    const contentBase64 = await readAsBase64(pendingFile.value)
    const created = await adminApiSend<MediaRow>('/api/admin/media', 'POST', {
      filename: pendingFile.value.name,
      mime: pendingFile.value.type || 'application/octet-stream',
      size: pendingFile.value.size,
      alt: alt.value,
      contentBase64,
    })
    setPending(null)
    alt.value = ''
    if (fileInput.value) fileInput.value.value = ''
    toast.success('Uploaded.')
    if (created?.id) {
      emit('select', created.id)
      return
    }
    await loadLibrary()
    tab.value = 'library'
  } catch (e) {
    uploadError.value =
      e instanceof Error ? e.message : 'Upload failed'
    toast.error(e, "Couldn't upload. Check the file and try again.")
  } finally {
    uploading.value = false
  }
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
</script>

<style lang="scss">
.admin-media-picker__dropzone {
  display: grid;
  place-items: center;
  position: relative;
  min-height: 7rem;
  padding: 1.25rem;
  border: 1px dashed var(--admin-border);
  background: var(--admin-surface-2);
  color: var(--admin-muted);
  font-size: 0.8125rem;
  text-align: center;
  cursor: pointer;
  overflow: hidden;
}
.admin-media-picker__dropzone.is-dragover {
  border-color: var(--admin-text);
  color: var(--admin-text);
}
.admin-media-picker__dropzone.has-preview {
  min-height: 11rem;
  padding: 0;
  border-style: solid;
}
.admin-media-picker__preview {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 11rem;
  max-height: 16rem;
  object-fit: contain;
  pointer-events: none;
}
.admin-media-picker__filename,
.admin-media-picker__filename-note {
  margin: 0;
  font-size: 0.75rem;
  word-break: break-all;
}
.admin-media-picker__filename-note {
  color: var(--admin-muted);
}
.admin-media-picker__tabs {
  display: flex;
  gap: 0.35rem;
  margin: 0 0 0.85rem;
}
.admin-media-picker__tab {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: var(--admin-control-h-sm);
  padding: 0 0.75rem;
  border: 1px solid var(--admin-border);
  background: transparent;
  color: var(--admin-muted);
  font: inherit;
  font-size: 0.75rem;
  cursor: pointer;
}
.admin-media-picker__tab.is-active {
  color: var(--admin-text);
  border-color: var(--admin-text);
  background: color-mix(in srgb, var(--admin-surface-2) 60%, var(--admin-text) 8%);
}
.admin-media-picker__upload {
  display: flex;
  flex-direction: column;
  gap: var(--admin-space-3);
}
.admin-media-picker__file {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  overflow: hidden;
}
</style>
