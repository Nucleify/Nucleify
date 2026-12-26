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
import type { FieldConfig } from '@shared_modules'
import type { DocumentFormModel } from '@admin'
import { FIELD_PLACEHOLDERS_KEY } from '../../cms/field_placeholders'
import { defaultCanonicalUrl } from '../../../utils/web_origin'

const props = defineProps<{
  fields: FieldConfig[]
  modelValue: DocumentFormModel
  collection?: string
}>()

provide(
  FIELD_PLACEHOLDERS_KEY,
  computed(() => ({
    canonical: defaultCanonicalUrl(
      props.collection || 'pages',
      props.modelValue.locale,
      props.modelValue.slug
    ),
  }))
)

const emit = defineEmits<{
  'update:modelValue': [value: DocumentFormModel]
}>()
</script>

<style lang="scss">
@use './index';
</style>
