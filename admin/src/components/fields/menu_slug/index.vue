<template>
  <FieldSelect
    :label="label"
    :description="description"
    :error="error"
    :model-value="modelValue"
    :options="options"
    :placeholder="placeholder"
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>

<script setup lang="ts">
import { loadMenus as loadMenusUtil } from './utils'
import { adminApiGet } from '../../../composables/use_api'

import type { FieldSelectOption } from '../select/index.vue'

const props = withDefaults(
  defineProps<{
    label?: string
    description?: string
    error?: string
    modelValue: string
    locale?: string
    placeholder?: string
  }>(),
  {
    label: 'Menu',
    description: '',
    error: '',
    locale: 'en',
    placeholder: 'Select a menu…',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const loaded = ref<FieldSelectOption[]>([])

const options = computed((): FieldSelectOption[] => {
  const rows = [...loaded.value]
  const current = String(props.modelValue || '').trim()
  if (current && !rows.some((row) => row.value === current)) {
    rows.unshift({ label: `${current} (missing)`, value: current })
  }
  if (!rows.some((row) => row.value === '')) {
    rows.unshift({ label: '— None —', value: '' })
  }
  return rows
})

const ctx: Record<string, any> = {
  props,
  emit,
  loaded,
  options,
  loadMenus,
}

async function loadMenus() {
  return loadMenusUtil(ctx)
}

onMounted(() => {
  void loadMenus()
})

watch(
  () => props.locale,
  () => {
    void loadMenus()
  }
)
</script>
