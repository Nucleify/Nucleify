import { computed } from 'vue'

import { useFramePage } from '@shared_modules/nuc_cms/composables/use_frame_page'

export function useFramePageSections() {
  const frame = useFramePage()
  const sections = computed(() => frame.value.sections)

  return { sections }
}
