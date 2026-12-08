<template>
  <div
    class="admin-form admin-form-skeleton"
    :style="{ maxWidth }"
    aria-busy="true"
    aria-label="Loading form"
  >
    <div v-for="(field, i) in fields" :key="`f-${i}`" class="admin-form__field">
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
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    fieldCount?: number
    maxWidth?: string
    submit?: boolean
    submitWidth?: string
  }>(),
  {
    fieldCount: 5,
    maxWidth: '32rem',
    submit: true,
    submitWidth: '4.5rem',
  }
)

const LABEL_PRESETS = ['5.5rem', '3.5rem', '3.25rem', '3rem', '4rem', '6rem']

const fields = computed(() =>
  Array.from({ length: props.fieldCount }, (_, i) => {
    const isTall = i === props.fieldCount - 2 && props.fieldCount > 3
    return {
      label: LABEL_PRESETS[i % LABEL_PRESETS.length]!,
      variant: 'input' as const,
      height: isTall ? '4.5rem' : undefined,
      width: undefined as string | undefined,
    }
  })
)
</script>
