<template>
  <FieldShell :label="label" :description="description" :error="error">
    <div class="admin-media-ref">
      <div
        v-if="previewSrc && previewFailed"
        class="admin-media-ref-empty admin-media-ref-empty--error"
      >
        Couldn't load image
      </div>
      <div v-else-if="previewSrc" class="admin-media-ref-frame">
        <img
          :src="previewSrc"
          :alt="previewAlt"
          class="admin-media-ref-img"
          @error="previewFailed = true"
        />
      </div>
      <div v-else class="admin-media-ref-empty">
        No image selected
      </div>

      <div class="admin-actions admin-media-ref-actions">
        <nui-button
          type="button"
          variant="outlined"
          :label="modelValue ? 'Change media' : 'Choose media'"
          @click="pickerOpen = true"
        />
        <nui-button
          v-if="modelValue"
          type="button"
          variant="outlined"
          label="Clear"
          @click="clear"
        />
      </div>

      <p
        v-if="metaLabel"
        class="admin-muted admin-media-ref-meta"
      >
        <span>{{ metaLabel }}</span>
        <a
          v-if="previewSrc"
          :href="previewSrc"
          target="_blank"
          rel="noopener"
        >
          · Open
        </a>
      </p>

      <FieldText
        v-if="selected"
        :model-value="selected.alt || ''"
        label="Alt"
        @update:model-value="patchAlt"
      />

      <MediaPickerModal
        :open="pickerOpen"
        :model-value="modelValue"
        @close="pickerOpen = false"
        @select="onSelect"
      />
    </div>
  </FieldShell>
</template>

<script setup lang="ts">
import { onSelect as onSelectUtil, clear as clearUtil, patchAlt as patchAltUtil, refreshRows as refreshRowsUtil } from './utils'
import { apiGet, apiSend } from '../../../composables/use_api'

import {
  isMediaId,
  isMediaUrl,
  mediaPublicUrl,
} from '../../../utils/media_url'

import { getWebOrigin } from '../../../utils/web_origin'

const props = withDefaults(
  defineProps<{
    label?: string
    description?: string
    error?: string
    modelValue?: string
  }>(),
  {
    label: '',
    description: '',
    error: '',
    modelValue: '',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

export type MediaRow = {
  id: string
  filename: string
  alt?: string
  mime?: string
  storage_path?: string
  public_url?: string
}

const config = useRuntimeConfig()

const supabaseUrl = computed(() =>
  String((config.public as { supabaseUrl?: string }).supabaseUrl || '')
)

const rows = ref<MediaRow[]>([])

const pickerOpen = ref(false)

const isExternalUrl = computed(
  () => Boolean(props.modelValue) && isMediaUrl(props.modelValue)
)

const selected = computed(() => {
  if (!props.modelValue || isExternalUrl.value) return null
  const row = rows.value.find((r) => r.id === props.modelValue)
  if (!row) return null
  return { ...row, publicUrl: mediaPublicUrl(row, supabaseUrl.value) }
})

const previewSrc = computed(() => {
  if (!props.modelValue) return ''
  if (isExternalUrl.value) {
    const url = props.modelValue.trim()
    return url.startsWith('/') && !url.startsWith('//')
      ? `${getWebOrigin()}${url}`
      : url
  }
  return selected.value?.publicUrl || ''
})

const previewFailed = ref(false)

const previewAlt = computed(
  () => selected.value?.alt || selected.value?.filename || 'Selected image'
)

const metaLabel = computed(() => {
  if (selected.value?.filename) return selected.value.filename
  if (isExternalUrl.value) return 'External URL'
  return ''
})

const ctx: Record<string, any> = {
  props,
  emit,
  config,
  supabaseUrl,
  rows,
  pickerOpen,
  isExternalUrl,
  selected,
  previewSrc,
  previewFailed,
  previewAlt,
  metaLabel,
  onSelect,
  clear,
  patchAlt,
  refreshRows,
}

function onSelect(id: string) {
  return onSelectUtil(ctx, id)
}

function clear() {
  return clearUtil(ctx)
}

async function patchAlt(alt: string) {
  return patchAltUtil(ctx, alt)
}

async function refreshRows() {
  return refreshRowsUtil(ctx)
}

watch(previewSrc, () => {
  previewFailed.value = false
})

onMounted(() => {
  void refreshRows()
})

watch(
  () => props.modelValue,
  async () => {
    if (!props.modelValue || isMediaUrl(props.modelValue)) return
    if (rows.value.some((r) => r.id === props.modelValue)) return
    await refreshRows()
  }
)
</script>

<style lang="scss">
@use './index';
</style>
