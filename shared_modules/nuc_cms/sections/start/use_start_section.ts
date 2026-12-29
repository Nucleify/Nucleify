import { computed } from 'vue'

import {
  cmsHomeModules,
  useCmsAttrs,
  useHomeCmsCopy,
  useSectionDomId,
} from '../../cms/use_section_props'
import { scrollFrameTo } from '../../utils/frame_scroll/scroll_frame_to'

export function useStartSection() {
  const cms = useCmsAttrs()
  const domId = useSectionDomId('start')
  const copy = useHomeCmsCopy()
  const modules = computed(() => cmsHomeModules(cms))

  function onCta(): void {
    scrollFrameTo('contact')
  }

  return { domId, copy, modules, onCta }
}
