import { useRoute } from 'nuxt/app'
import { computed } from 'vue'

import { usePreviewFramePage } from '@shared_modules/nuc_cms/composables/use_preview_frame_page'

export function usePreviewPage() {
  const route = useRoute()
  const { pending, error, frame } = usePreviewFramePage()

  const sections = computed(() => frame.value.sections)
  const showPending = computed(
    () => pending.value && sections.value.length === 0
  )
  const embedded = computed(() => String(route.query.embed || '') === '1')

  return { error, sections, showPending, embedded }
}
