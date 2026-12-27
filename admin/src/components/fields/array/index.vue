<template>
  <FieldShell :label="label" :description="description" :error="error">
    <div class="admin-array">
      <div
        v-for="(row, index) in rows"
        :key="index"
        class="admin-array-row"
      >
        <SchemaFormRenderer
          :fields="fields"
          :model-value="row"
          position="all"
          @update:model-value="updateRow(index, $event)"
        />
        <nui-button
          type="button"
          variant="outlined"
          label="Remove"
          @click="removeAt(index)"
        />
      </div>
      <nui-button
        type="button"
        variant="filled"
        label="Add row"
        @click="addRow"
      />
    </div>
  </FieldShell>
</template>

<script setup lang="ts">
import type { FieldConfig } from '@shared_modules'
import { FIELD_ARRAY_DEFAULTS } from './constants'
import type { FieldArrayEmit } from './types'
import { useFieldArray } from './utils'

const props = withDefaults(
  defineProps<{
    label?: string
    description?: string
    error?: string
    modelValue?: Record<string, unknown>[]
    fields: FieldConfig[]
  }>(),
  FIELD_ARRAY_DEFAULTS
)

const emit = defineEmits<FieldArrayEmit>()

const { rows, addRow, removeAt, updateRow } = useFieldArray(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
