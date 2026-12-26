<template>
  <label class="admin-field-checkbox">
    <nui-checkbox
      :checked.prop="checked"
      :aria-label="ariaLabel || label"
      @change="onChange"
    />
    <span>{{ label }}</span>
  </label>
</template>

<script setup lang="ts">
import { onChange as onChangeUtil } from './utils'
withDefaults(
  defineProps<{
    label: string
    checked: boolean
    ariaLabel?: string
  }>(),
  {
    ariaLabel: '',
  }
)

const emit = defineEmits<{
  'update:checked': [checked: boolean]
}>()

const ctx: Record<string, any> = {
  emit,
  onChange,
}

function onChange(event: Event) {
  return onChangeUtil(ctx, event)
}
</script>

<style lang="scss">
@use './index';
</style>
