<template>
  <nui-dialog
    v-if="open"
    visible
    header="Choose media"
    width="42rem"
    dismissable-mask
    @hide="emit('close')"
  >
    <div class="admin-media-picker-tabs" role="tablist">
      <button
        type="button"
        class="admin-media-picker-tab"
        role="tab"
        :aria-selected="tab === 'library'"
        :class="{ 'is-active': tab === 'library' }"
        @click="tab = 'library'"
      >
        Media
      </button>
      <button
        type="button"
        class="admin-media-picker-tab"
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
      <p v-if="loadError" class="admin-form-error">{{ loadError }}</p>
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
          <div class="admin-media-card-thumb">
            <img
              v-if="row.mime?.startsWith('image/') && thumb(row)"
              :src="thumb(row)"
              :alt="row.alt || row.filename"
            />
            <span v-else>{{ row.mime || 'file' }}</span>
          </div>
          <p class="admin-media-card-name">{{ row.filename }}</p>
        </button>
      </div>
    </template>

    <div v-else class="admin-media-picker-upload">
      <label
        class="admin-media-picker-dropzone"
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
          class="admin-media-picker-file"
          @change="onFileInput"
        />
        <img
          v-if="previewUrl"
          :src="previewUrl"
          :alt="pendingFile?.name || 'Preview'"
          class="admin-media-picker-preview"
        />
        <span v-else-if="pendingFile" class="admin-media-picker-filename">
          {{ pendingFile.name }}
        </span>
        <span v-else>Drop an image here, or click to browse</span>
      </label>
      <p
        v-if="pendingFile && previewUrl"
        class="admin-muted admin-media-picker-filename-note"
      >
        {{ pendingFile.name }}
      </p>
      <FieldText
        :model-value="alt"
        label="Alt text"
        placeholder="Optional"
        @update:model-value="alt = $event"
      />
      <p v-if="uploadError" class="admin-form-error">{{ uploadError }}</p>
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
import { thumb as thumbUtil, readAsBase64 as readAsBase64Util, onFileInput as onFileInputUtil, onDrop as onDropUtil, loadLibrary as loadLibraryUtil, upload as uploadUtil } from './utils'
import { adminApiGet, adminApiSend } from '../../../composables/use_api'

import { useFilePreview } from '../../../composables/use_file_preview'

import { useAdminToast } from '../../../composables/use_toast'

import { mediaPublicUrl } from '../../../utils/media_url'

export type MediaRow = {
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

const ctx: Record<string, any> = {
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
</script>

<style lang="scss">
@use './index';
</style>
