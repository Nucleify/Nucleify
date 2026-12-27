<template>
  <div class="admin-document-grid">
    <div class="admin-document-main">
      <SchemaFormRenderer
        :fields="fields"
        :model-value="modelValue"
        position="main"
        @update:model-value="emit('update:modelValue', $event as any)"
      />
    </div>
    <DocumentMetaSidebar>
      <SchemaFormRenderer
        :fields="fields"
        :model-value="modelValue"
        position="sidebar"
        @update:model-value="emit('update:modelValue', $event as any)"
      />
      <slot name="sidebar" />
    </DocumentMetaSidebar>
  </div>
</template>

<script setup lang="ts">
import { provideFieldPlaceholders } from './provide_field_placeholders'
import type { DocumentFormEmit, DocumentFormProps } from './types'

const props = defineProps<DocumentFormProps>()

provideFieldPlaceholders(props)

const emit = defineEmits<DocumentFormEmit>()
</script>

<style lang="scss" src="./_index.scss" />
