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
import type { FieldMediaRefEmit } from './types'
import { useFieldMediaRef } from './utils'

export type { MediaRow } from './types'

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

const emit = defineEmits<FieldMediaRefEmit>()

const {
  pickerOpen,
  selected,
  previewSrc,
  previewFailed,
  previewAlt,
  metaLabel,
  onSelect,
  clear,
  patchAlt,
} = useFieldMediaRef(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
