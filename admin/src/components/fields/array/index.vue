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
import { emitRows as emitRowsUtil, addRow as addRowUtil, removeAt as removeAtUtil, updateRow as updateRowUtil } from './utils'
import type { FieldConfig } from '@shared_modules'

const props = withDefaults(
  defineProps<{
    label?: string
    description?: string
    error?: string
    modelValue?: Record<string, unknown>[]
    fields: FieldConfig[]
  }>(),
  {
    label: '',
    description: '',
    error: '',
    modelValue: () => [],
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: Record<string, unknown>[]]
}>()

const rows = computed(() =>
  Array.isArray(props.modelValue) ? props.modelValue : []
)

const ctx: Record<string, any> = {
  props,
  emit,
  rows,
  emitRows,
  addRow,
  removeAt,
  updateRow,
}

function emitRows(next: Record<string, unknown>[]) {
  return emitRowsUtil(ctx, next)
}

function addRow() {
  return addRowUtil(ctx)
}

function removeAt(index: number) {
  return removeAtUtil(ctx, index)
}

function updateRow(index: number, value: Record<string, unknown>) {
  return updateRowUtil(ctx, index, value)
}
</script>

<style lang="scss">
@use './index';
</style>
