import { computed } from 'vue'
import { FORM_SKELETON_LABEL_PRESETS } from './constants'

export function useFormSkeleton(props: { fieldCount: number }) {
  const fields = computed(() =>
    Array.from({ length: props.fieldCount }, (_, i) => {
      const isTall = i === props.fieldCount - 2 && props.fieldCount > 3
      return {
        label:
          FORM_SKELETON_LABEL_PRESETS[i % FORM_SKELETON_LABEL_PRESETS.length]!,
        variant: 'input' as const,
        height: isTall ? '4.5rem' : undefined,
        width: undefined as string | undefined,
      }
    })
  )

  return { fields }
}
