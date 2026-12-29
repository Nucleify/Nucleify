import { ref } from 'vue'

import { thesisReveal } from './motion'

import {
  NUC_INVESTOR_SHELLS,
  NUC_INVESTOR_THESIS,
  nucInvestorShellArcs,
} from '../../cms/defaults/content/investor'
import { coalesceArray } from '../../cms/merge_props'
import {
  useCmsAttrs,
  useInvestorCmsCopy,
  useSectionDomId,
} from '../../cms/use_section_props'
import { useFrameSectionReveal } from '../../composables/use_frame_section_reveal'
import { scrollFrameTo } from '../../utils/frame_scroll/scroll_frame_to'

export function useThesisSection() {
  const rootEl = ref<HTMLElement | null>(null)
  useFrameSectionReveal(rootEl, thesisReveal)

  const cms = useCmsAttrs()
  const domId = useSectionDomId('thesis')
  const copy = useInvestorCmsCopy()
  const thesis = coalesceArray(
    cms.items,
    NUC_INVESTOR_THESIS
  ) as unknown as typeof NUC_INVESTOR_THESIS
  const shells = coalesceArray(
    cms.shells,
    NUC_INVESTOR_SHELLS
  ) as unknown as typeof NUC_INVESTOR_SHELLS
  const shellCount = shells.length
  const arcs = nucInvestorShellArcs()
  const shareLabel = `Seven shells from one nucleus: ${shells
    .map((s) => s.label)
    .join(', ')}`

  function go(): void {
    scrollFrameTo('savings')
  }

  return {
    rootEl,
    domId,
    copy,
    thesis,
    shells,
    shellCount,
    arcs,
    shareLabel,
    go,
  }
}
