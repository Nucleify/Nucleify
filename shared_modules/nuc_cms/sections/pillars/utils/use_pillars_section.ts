import { computed, ref } from 'vue'

import { pillarsReveal } from '../motion'

import {
  NUC_HOME_SHELLS,
  nucHomeShellArcs,
} from '../../../cms/defaults/content/home'
import { coalesceArray } from '../../../cms/merge_props'
import {
  cmsHomePillars,
  useCmsAttrs,
  useHomeCmsCopy,
  useSectionDomId,
} from '../../../cms/use_section_props'
import { useFrameSectionReveal } from '../../../composables/use_frame_section_reveal'
import { scrollFrameTo } from '../../../utils/frame_scroll/scroll_frame_to'

export function usePillarsSection() {
  const rootEl = ref<HTMLElement | null>(null)
  useFrameSectionReveal(rootEl, pillarsReveal)

  const cms = useCmsAttrs()
  const domId = useSectionDomId('architecture')
  const copy = useHomeCmsCopy()
  const pillars = computed(() => cmsHomePillars(cms))
  const shells = coalesceArray(
    cms.shells,
    NUC_HOME_SHELLS
  ) as typeof NUC_HOME_SHELLS
  const shellCount = shells.length
  const arcs = nucHomeShellArcs()
  const shareLabel = computed(
    () =>
      `Seven shells from one nucleus: ${shells.map((s) => s.label).join(', ')}`
  )

  function onCta(): void {
    scrollFrameTo('stack')
  }

  return {
    rootEl,
    domId,
    copy,
    pillars,
    shells,
    shellCount,
    arcs,
    shareLabel,
    onCta,
  }
}
