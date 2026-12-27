<template>
  <div
    class="admin-form admin-form-skeleton"
    :style="{ maxWidth }"
    aria-busy="true"
    aria-label="Loading form"
  >
    <div v-for="(field, i) in fields" :key="`f-${i}`" class="admin-form-field">
      <AdminSkeleton variant="label" :width="field.label" />
      <AdminSkeleton
        :variant="field.variant || 'input'"
        :height="field.height"
        :width="field.width"
      />
    </div>
    <AdminSkeleton v-if="submit" variant="button" :width="submitWidth" />
  </div>
</template>

<script setup lang="ts">
import { FORM_SKELETON_DEFAULTS } from './constants'
import { useFormSkeleton } from './use_form_skeleton'

const props = withDefaults(
  defineProps<{
    fieldCount?: number
    maxWidth?: string
    submit?: boolean
    submitWidth?: string
  }>(),
  FORM_SKELETON_DEFAULTS
)

const { fields } = useFormSkeleton(props)
</script>
