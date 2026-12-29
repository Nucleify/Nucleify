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
import type { FieldCheckboxEmit } from './types'
import { useFieldCheckbox } from './utils'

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

const emit = defineEmits<FieldCheckboxEmit>()

const { onChange } = useFieldCheckbox(emit)
</script>

<style lang="scss" src="./_index.scss" />
